/**
 * WebSocket transport for real-time CMS APIs.
 * Supports Framer Server API, Sanity Live Content API, and other WebSocket-based CMS APIs.
 */

import type { Logger } from "./logger.js";
import { createLogger } from "./logger.js";

export interface WebSocketTransportConfig {
  url: string;
  protocols?: string | string[];
  headers?: Record<string, string>;
  reconnect?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  heartbeatInterval?: number;
  logger?: Logger;
}

export interface WebSocketMessage {
  type: string;
  payload: unknown;
  id?: string;
  timestamp: string;
}

export type WebSocketMessageHandler = (message: WebSocketMessage) => void | Promise<void>;
export type WebSocketErrorHandler = (error: Error) => void | Promise<void>;
export type WebSocketCloseHandler = (code: number, reason: string) => void | Promise<void>;
export type WebSocketOpenHandler = () => void | Promise<void>;

export interface WebSocketTransportEvents {
  onOpen?: WebSocketOpenHandler;
  onMessage?: WebSocketMessageHandler;
  onError?: WebSocketErrorHandler;
  onClose?: WebSocketCloseHandler;
}

/**
 * WebSocket transport with automatic reconnection, heartbeat, and message routing.
 */
export class WebSocketTransport {
  private readonly config: Required<WebSocketTransportConfig>;
  private readonly logger: Logger;
  private ws: WebSocket | null = null;
  private readonly messageHandlers = new Map<string, WebSocketMessageHandler[]>();
  private readonly eventHandlers: WebSocketTransportEvents = {};
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private heartbeatTimer: ReturnType<typeof setTimeout> | null = null;
  private messageId = 0;
  private pendingRequests = new Map<string, { resolve: (value: unknown) => void; reject: (error: Error) => void }>();
  private isConnecting = false;
  private isIntentionalClose = false;

  constructor(config: WebSocketTransportConfig) {
    this.config = {
      reconnect: config.reconnect ?? true,
      reconnectInterval: config.reconnectInterval ?? 5000,
      maxReconnectAttempts: config.maxReconnectAttempts ?? 10,
      heartbeatInterval: config.heartbeatInterval ?? 30000,
      logger: config.logger ?? createLogger("websocket-transport"),
      url: config.url,
      protocols: config.protocols ?? [],
      headers: config.headers ?? {},
    };
    this.logger = this.config.logger;
  }

  /**
   * Connect to the WebSocket server.
   */
  async connect(): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return;
    }

    if (this.isConnecting) {
      // Wait for existing connection attempt
      await new Promise<void>((resolve) => {
        const checkInterval = setInterval(() => {
          if (!this.isConnecting) {
            clearInterval(checkInterval);
            resolve();
          }
        }, 100);
      });
      return;
    }

    this.isConnecting = true;
    this.isIntentionalClose = false;

    return new Promise((resolve, reject) => {
      try {
        this.logger.debug(`Connecting to WebSocket: ${this.config.url}`);

        this.ws = new WebSocket(this.config.url, this.config.protocols);

        // Set up headers if supported (Node.js 18+)
        if (this.config.headers && typeof (this.ws as WebSocket & { setHeader?: (name: string, value: string) => void }).setHeader === "function") {
          for (const [key, value] of Object.entries(this.config.headers)) {
            (this.ws as WebSocket & { setHeader: (name: string, value: string) => void }).setHeader(key, value);
          }
        }

        this.ws.onopen = () => {
          this.isConnecting = false;
          this.reconnectAttempts = 0;
          this.logger.info(`WebSocket connected: ${this.config.url}`);
          this.startHeartbeat();
          this.eventHandlers.onOpen?.();
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onerror = (error) => {
          this.logger.error(`WebSocket error: ${this.config.url}`, { error });
          this.eventHandlers.onError?.(error instanceof Error ? error : new Error(String(error)));
          if (this.isConnecting) {
            this.isConnecting = false;
            reject(error instanceof Error ? error : new Error(String(error)));
          }
        };

        this.ws.onclose = (event) => {
          this.isConnecting = false;
          this.stopHeartbeat();
          this.logger.warn(`WebSocket closed: ${this.config.url}`, { code: event.code, reason: event.reason });
          this.eventHandlers.onClose?.(event.code, event.reason);

          if (!this.isIntentionalClose && this.config.reconnect) {
            this.scheduleReconnect();
          }
        };
      } catch (error) {
        this.isConnecting = false;
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    });
  }

  /**
   * Disconnect from the WebSocket server.
   */
  async disconnect(): Promise<void> {
    this.isIntentionalClose = true;
    this.stopHeartbeat();

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      this.ws.close(1000, "Intentional disconnect");
      this.ws = null;
    }

    // Reject all pending requests
    for (const [, pending] of this.pendingRequests) {
      pending.reject(new Error("WebSocket disconnected"));
    }
    this.pendingRequests.clear();

    this.logger.info(`WebSocket disconnected: ${this.config.url}`);
  }

  /**
   * Send a message and optionally wait for a response.
   */
  async send<T = unknown>(type: string, payload: unknown, waitForResponse = false): Promise<T | void> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error("WebSocket not connected");
    }

    const id = waitForResponse ? `req-${++this.messageId}` : undefined;
    const message: WebSocketMessage = {
      type,
      payload,
      id,
      timestamp: new Date().toISOString(),
    };

    return new Promise((resolve, reject) => {
      if (waitForResponse && id) {
        // Set up response handler
        const timeout = setTimeout(() => {
          this.pendingRequests.delete(id!);
          reject(new Error(`Response timeout for ${type}`));
        }, 30000);

        this.pendingRequests.set(id, {
          resolve: (value) => {
            clearTimeout(timeout);
            resolve(value as T);
          },
          reject: (error) => {
            clearTimeout(timeout);
            reject(error);
          },
        });
      }

      try {
        this.ws!.send(JSON.stringify(message));
        if (!waitForResponse) {
          resolve(undefined as T);
        }
      } catch (error) {
        if (id) this.pendingRequests.delete(id);
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    });
  }

  /**
   * Register a handler for a specific message type.
   */
  onMessage(type: string, handler: WebSocketMessageHandler): () => void {
    const handlers = this.messageHandlers.get(type) ?? [];
    handlers.push(handler);
    this.messageHandlers.set(type, handlers);

    // Return unsubscribe function
    return () => {
      const current = this.messageHandlers.get(type) ?? [];
      const index = current.indexOf(handler);
      if (index >= 0) {
        current.splice(index, 1);
      }
    };
  }

  /**
   * Register event handlers.
   */
  on(events: WebSocketTransportEvents): void {
    if (events.onOpen) this.eventHandlers.onOpen = events.onOpen;
    if (events.onError) this.eventHandlers.onError = events.onError;
    if (events.onClose) this.eventHandlers.onClose = events.onClose;
  }

  /**
   * Check if connected.
   */
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  /**
   * Get connection state.
   */
  getState(): "connecting" | "open" | "closing" | "closed" {
    if (!this.ws) return "closed";
    switch (this.ws.readyState) {
      case WebSocket.CONNECTING: return "connecting";
      case WebSocket.OPEN: return "open";
      case WebSocket.CLOSING: return "closing";
      case WebSocket.CLOSED: return "closed";
      default: return "closed";
    }
  }

  // ─── Private Methods ──────────────────────────────────────────────────

  private handleMessage(data: string | ArrayBuffer | ArrayBufferView): void {
    try {
      const parsed = JSON.parse(data.toString()) as WebSocketMessage;

      // Handle response to pending request
      if (parsed.id && this.pendingRequests.has(parsed.id)) {
        const pending = this.pendingRequests.get(parsed.id)!;
        this.pendingRequests.delete(parsed.id);
        pending.resolve(parsed.payload);
        return;
      }

      // Handle regular message
      const handlers = this.messageHandlers.get(parsed.type) ?? [];
      for (const handler of handlers) {
        try {
          handler(parsed);
        } catch (error) {
          this.logger.error(`Error in message handler for ${parsed.type}`, {
            error: error instanceof Error ? error.message : String(error),
          });
        }
      }

      // Also call wildcard handlers
      const wildcardHandlers = this.messageHandlers.get("*") ?? [];
      for (const handler of wildcardHandlers) {
        try {
          handler(parsed);
        } catch (error) {
          this.logger.error(`Error in wildcard message handler`, {
            error: error instanceof Error ? error.message : String(error),
          });
        }
      }
    } catch (error) {
      this.logger.warn(`Failed to parse WebSocket message`, {
        error: error instanceof Error ? error.message : String(error),
        data: data.toString().slice(0, 200),
      });
    }
  }

  private startHeartbeat(): void {
    if (this.heartbeatTimer) return;

    this.heartbeatTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.send("ping", { timestamp: Date.now() }).catch(() => {
          // Ignore ping errors
        });
      } else {
        this.stopHeartbeat();
      }
    }, this.config.heartbeatInterval);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.config.maxReconnectAttempts) {
      this.logger.error(`Max reconnect attempts reached for ${this.config.url}`);
      return;
    }

    this.reconnectAttempts++;
    const delay = this.config.reconnectInterval * Math.min(this.reconnectAttempts, 5); // Cap at 5x

    this.logger.info(`Scheduling reconnect attempt ${this.reconnectAttempts}/${this.config.maxReconnectAttempts} in ${delay}ms`);

    this.reconnectTimer = setTimeout(() => {
      this.connect().catch((error) => {
        this.logger.error(`Reconnect failed`, { error: error.message });
      });
    }, delay);
  }
}

/**
 * Factory for creating WebSocket transports for known CMS platforms.
 */
export const WebSocketTransportFactory = {
  /**
   * Create transport for Framer Server API.
   */
  createFramerTransport(projectUrl: string, apiKey: string, logger?: Logger): WebSocketTransport {
    // Framer uses WebSocket at wss://api.framer.com/v1/projects/{projectId}/connect
    const wsUrl = projectUrl.replace("https://framer.com/projects/", "wss://api.framer.com/v1/projects/") + "/connect";
    return new WebSocketTransport({
      url: `${wsUrl}?api_key=${encodeURIComponent(apiKey)}`,
      reconnect: true,
      reconnectInterval: 5000,
      maxReconnectAttempts: 10,
      heartbeatInterval: 30000,
      logger: logger ?? createLogger("websocket:framer"),
    });
  },

  /**
   * Create transport for Sanity Live Content API.
   */
  createSanityLiveContentTransport(projectId: string, dataset: string, token: string, logger?: Logger): WebSocketTransport {
    // Sanity Live Content uses SSE, not WebSocket, but we can use this for other real-time needs
    const wsUrl = `wss://${projectId}.api.sanity.io/v2024-01-01/data/listen/${dataset}`;
    return new WebSocketTransport({
      url: wsUrl,
      headers: { Authorization: `Bearer ${token}` },
      reconnect: true,
      reconnectInterval: 5000,
      maxReconnectAttempts: 10,
      heartbeatInterval: 30000,
      logger: logger ?? createLogger("websocket:sanity"),
    });
  },

  /**
   * Create generic WebSocket transport.
   */
  create(url: string, options?: Partial<WebSocketTransportConfig>): WebSocketTransport {
    return new WebSocketTransport({ url, ...options });
  },
};

/**
 * Create a WebSocket transport instance.
 */
export function createWebSocketTransport(config: WebSocketTransportConfig): WebSocketTransport {
  return new WebSocketTransport(config);
}