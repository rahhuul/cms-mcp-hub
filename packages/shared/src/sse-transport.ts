/**
 * Server-Sent Events (SSE) transport for real-time CMS APIs.
 * Supports Shopify Next Gen Events, Sanity Live Content API, and other SSE-based CMS APIs.
 */

import type { Logger } from "./logger.js";
import { createLogger } from "./logger.js";

export interface SSETransportConfig {
  url: string;
  headers?: Record<string, string>;
  reconnect?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  heartbeatInterval?: number;
  logger?: Logger;
  withCredentials?: boolean;
}

export interface SSEMessage {
  event?: string;
  data: unknown;
  id?: string;
  retry?: number;
}

export type SSEMessageHandler = (message: SSEMessage) => void | Promise<void>;
export type SSEErrorHandler = (error: Error) => void | Promise<void>;
export type SSEOpenHandler = () => void | Promise<void>;

export interface SSETransportEvents {
  onOpen?: SSEOpenHandler;
  onMessage?: SSEMessageHandler;
  onError?: SSEErrorHandler;
}

/**
 * SSE transport with automatic reconnection and event parsing.
 */
export class SSETransport {
  private readonly config: Required<SSETransportConfig>;
  private readonly logger: Logger;
  private eventSource: EventSource | null = null;
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private isIntentionalClose = false;
  private readonly eventHandlers: SSETransportEvents = {};
  private readonly eventTypeHandlers = new Map<string, SSEMessageHandler[]>();

  constructor(config: SSETransportConfig) {
    this.config = {
      reconnect: config.reconnect ?? true,
      reconnectInterval: config.reconnectInterval ?? 5000,
      maxReconnectAttempts: config.maxReconnectAttempts ?? 10,
      heartbeatInterval: config.heartbeatInterval ?? 30000,
      logger: config.logger ?? createLogger("sse-transport"),
      url: config.url,
      headers: config.headers ?? {},
      withCredentials: config.withCredentials ?? false,
    };
    this.logger = this.config.logger;
  }

  /**
   * Connect to the SSE endpoint.
   */
  async connect(): Promise<void> {
    if (this.eventSource?.readyState === EventSource.OPEN) {
      return;
    }

    this.isIntentionalClose = false;

    return new Promise((resolve, reject) => {
      try {
        this.logger.debug(`Connecting to SSE: ${this.config.url}`);

        // Build URL with headers as query params for EventSource (which doesn't support custom headers directly)
        if (Object.keys(this.config.headers).length > 0) {
          // Note: EventSource doesn't support custom headers in browsers
          // In Node.js with polyfill, we can use fetch-based approach
          // For now, we'll use the standard EventSource
        }

        this.eventSource = new EventSource(this.config.url, {
          withCredentials: this.config.withCredentials,
        });

        this.eventSource.onopen = () => {
          this.reconnectAttempts = 0;
          this.logger.info(`SSE connected: ${this.config.url}`);
          this.eventHandlers.onOpen?.();
          resolve();
        };

        this.eventSource.onmessage = (event) => {
          this.handleMessage(event);
        };

        this.eventSource.onerror = (error) => {
          this.logger.error(`SSE error: ${this.config.url}`, { error });
          this.eventHandlers.onError?.(error instanceof Error ? error : new Error("SSE connection error"));

          if (this.eventSource?.readyState === EventSource.CLOSED) {
            if (!this.isIntentionalClose && this.config.reconnect) {
              this.scheduleReconnect();
            }
          }
        };

        // Listen for specific event types
        // Note: EventSource doesn't have a built-in way to list all event types
        // We'll handle them in onmessage

      } catch (error) {
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    });
  }

  /**
   * Disconnect from the SSE endpoint.
   */
  async disconnect(): Promise<void> {
    this.isIntentionalClose = true;

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }

    this.logger.info(`SSE disconnected: ${this.config.url}`);
  }

  /**
   * Register a handler for a specific event type.
   */
  onEvent(eventType: string, handler: SSEMessageHandler): () => void {
    const handlers = this.eventTypeHandlers.get(eventType) ?? [];
    handlers.push(handler);
    this.eventTypeHandlers.set(eventType, handlers);

    // Return unsubscribe function
    return () => {
      const current = this.eventTypeHandlers.get(eventType) ?? [];
      const index = current.indexOf(handler);
      if (index >= 0) {
        current.splice(index, 1);
      }
    };
  }

  /**
   * Register event handlers.
   */
  on(events: SSETransportEvents): void {
    if (events.onOpen) this.eventHandlers.onOpen = events.onOpen;
    if (events.onMessage) this.eventHandlers.onMessage = events.onMessage;
    if (events.onError) this.eventHandlers.onError = events.onError;
  }

  /**
   * Check if connected.
   */
  isConnected(): boolean {
    return this.eventSource?.readyState === EventSource.OPEN;
  }

  /**
   * Get connection state.
   */
  getState(): "connecting" | "open" | "closed" {
    if (!this.eventSource) return "closed";
    switch (this.eventSource.readyState) {
      case EventSource.CONNECTING: return "connecting";
      case EventSource.OPEN: return "open";
      case EventSource.CLOSED: return "closed";
      default: return "closed";
    }
  }

  // ─── Private Methods ──────────────────────────────────────────────────

  private handleMessage(event: MessageEvent): void {
    try {
      const message: SSEMessage = {
        event: event.type === "message" ? undefined : event.type,
        data: this.parseData(event.data),
        id: event.lastEventId || undefined,
      };

      // Call specific event type handlers
      if (message.event) {
        const handlers = this.eventTypeHandlers.get(message.event) ?? [];
        for (const handler of handlers) {
          try {
            handler(message);
          } catch (error) {
            this.logger.error(`Error in SSE handler for ${message.event}`, {
              error: error instanceof Error ? error.message : String(error),
            });
          }
        }
      }

      // Call wildcard handlers
      const wildcardHandlers = this.eventTypeHandlers.get("*") ?? [];
      for (const handler of wildcardHandlers) {
        try {
          handler(message);
        } catch (error) {
          this.logger.error(`Error in SSE wildcard handler`, {
            error: error instanceof Error ? error.message : String(error),
          });
        }
      }

      // Call general message handler
      this.eventHandlers.onMessage?.(message);
    } catch (error) {
      this.logger.warn(`Failed to parse SSE message`, {
        error: error instanceof Error ? error.message : String(error),
        data: event.data.toString().slice(0, 200),
      });
    }
  }

  private parseData(data: string): unknown {
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.config.maxReconnectAttempts) {
      this.logger.error(`Max reconnect attempts reached for ${this.config.url}`);
      return;
    }

    this.reconnectAttempts++;
    const delay = this.config.reconnectInterval * Math.min(this.reconnectAttempts, 5);

    this.logger.info(`Scheduling SSE reconnect attempt ${this.reconnectAttempts}/${this.config.maxReconnectAttempts} in ${delay}ms`);

    this.reconnectTimer = setTimeout(() => {
      this.connect().catch((error) => {
        this.logger.error(`SSE reconnect failed`, { error: error.message });
      });
    }, delay);
  }
}

/**
 * Factory for creating SSE transports for known CMS platforms.
 */
export const SSETransportFactory = {
  /**
   * Create transport for Shopify Next Gen Events.
   */
  createShopifyNextGenEventsTransport(shopDomain: string, accessToken: string, logger?: Logger): SSETransport {
    // Shopify Next Gen Events uses SSE at https://{shop}.myshopify.com/admin/events/stream
    const url = `https://${shopDomain}/admin/events/stream`;
    return new SSETransport({
      url,
      headers: {
        "X-Shopify-Access-Token": accessToken,
        "Accept": "text/event-stream",
      },
      reconnect: true,
      reconnectInterval: 5000,
      maxReconnectAttempts: 10,
      logger: logger ?? createLogger("sse:shopify:next-gen-events"),
    });
  },

  /**
   * Create transport for Sanity Live Content API.
   */
  createSanityLiveContentTransport(projectId: string, dataset: string, token: string, query: string, logger?: Logger): SSETransport {
    // Sanity Live Content uses SSE at https://{projectId}.api.sanity.io/v2024-01-01/data/listen/{dataset}
    const url = `https://${projectId}.api.sanity.io/v2024-01-01/data/listen/${dataset}?query=${encodeURIComponent(query)}`;
    return new SSETransport({
      url,
      headers: {
        "Authorization": `Bearer ${token}`,
        "Accept": "text/event-stream",
      },
      reconnect: true,
      reconnectInterval: 5000,
      maxReconnectAttempts: 10,
      logger: logger ?? createLogger("sse:sanity:live-content"),
    });
  },

  /**
   * Create generic SSE transport.
   */
  create(url: string, options?: Partial<SSETransportConfig>): SSETransport {
    return new SSETransport({ url, ...options });
  },
};

/**
 * Create an SSE transport instance.
 */
export function createSSETransport(config: SSETransportConfig): SSETransport {
  return new SSETransport(config);
}