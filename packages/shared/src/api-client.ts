/**
 * Base API client with retry, rate limiting, and error handling.
 * Each CMS package extends or wraps this for platform-specific needs.
 * Now supports version detection, compatibility layers, and feature flags.
 */

import type { ApiClientConfig, RequestOptions } from "./types/index.js";
import { ApiError, isRetryableStatus } from "./errors.js";
import { RateLimiter } from "./rate-limiter.js";
import { Logger, createLogger } from "./logger.js";
import { VersionDetector, createVersionDetector } from "./version-detector.js";
import { CompatLayer, createCompatLayer, type CompatLayerConfig } from "./compat-layer.js";
import { FeatureFlags, createFeatureFlags, type FeatureFlagsOptions } from "./feature-flags.js";
import { WebSocketTransport, createWebSocketTransport, type WebSocketTransportConfig } from "./websocket-transport.js";
import { SSETransport, createSSETransport, type SSETransportConfig } from "./sse-transport.js";

const DEFAULT_MAX_RETRIES = 3;
const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_RATE_LIMIT = 10;
const BASE_BACKOFF_MS = 1000;

export type TransportType = "http" | "websocket" | "sse";

export interface EnhancedApiClientConfig extends ApiClientConfig {
  /** Platform name for version detection and feature flags */
  platform?: string;
  /** Enable automatic version detection on startup */
  autoDetectVersion?: boolean;
  /** Feature flags configuration */
  featureFlags?: FeatureFlagsOptions;
  /** Compatibility layer configuration */
  compatLayer?: CompatLayerConfig;
  /** Default compat mode if auto-detection fails */
  defaultCompatMode?: "auto" | "legacy" | "modern";
  /** Transport type for API communication */
  transport?: TransportType;
  /** WebSocket transport configuration */
  websocketConfig?: WebSocketTransportConfig;
  /** SSE transport configuration */
  sseConfig?: SSETransportConfig;
}

export interface VersionInfo {
  platform: string;
  version: string;
  detectedAt: string;
  detectionMethod: string;
  capabilities: string[];
}

/**
 * Enhanced API client with version detection, compatibility layers, and feature flags.
 * Maintains full backward compatibility with existing ApiClient usage.
 */
export class ApiClient {
  protected readonly baseUrl: string;
  protected readonly headers: Record<string, string>;
  private readonly maxRetries: number;
  private readonly timeoutMs: number;
  private readonly rateLimiter: RateLimiter;
  protected readonly logger: Logger;

  // Enhanced features
  private readonly platform: string;
  private readonly autoDetectVersion: boolean;
  private readonly transportType: TransportType;
  private readonly websocketConfig?: WebSocketTransportConfig;
  private readonly sseConfig?: SSETransportConfig;
  private versionDetector: VersionDetector | null = null;
  private compatLayer: CompatLayer | null = null;
  private featureFlags: FeatureFlags | null = null;
  private detectedVersion: VersionInfo | null = null;
  private websocketTransport: WebSocketTransport | null = null;
  private sseTransport: SSETransport | null = null;

  constructor(config: EnhancedApiClientConfig, logger?: Logger) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, "");
    this.headers = config.headers ?? {};
    this.maxRetries = config.maxRetries ?? DEFAULT_MAX_RETRIES;
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.rateLimiter = new RateLimiter(config.rateLimitPerSecond ?? DEFAULT_RATE_LIMIT);
    this.logger = logger ?? createLogger(`cmsmcp:api:${config.platform ?? "unknown"}`);

    this.platform = config.platform ?? "unknown";
    this.autoDetectVersion = config.autoDetectVersion ?? false;
    this.transportType = config.transport ?? "http";
    this.websocketConfig = config.websocketConfig;
    this.sseConfig = config.sseConfig;

    // Initialize feature flags if configured
    if (config.featureFlags) {
      this.featureFlags = createFeatureFlags({
        ...config.featureFlags,
        platform: this.platform,
        logger: this.logger,
      });
    }

    // Initialize compat layer if configured
    if (config.compatLayer) {
      this.compatLayer = createCompatLayer({
        ...config.compatLayer,
        platform: this.platform,
        logger: this.logger,
      });
    }

    // Initialize version detector
    this.versionDetector = createVersionDetector({
      platform: this.platform,
      baseUrl: this.baseUrl,
      headers: this.headers,
      timeoutMs: config.timeoutMs ?? DEFAULT_TIMEOUT_MS,
      logger: this.logger,
    });
  }

  /**
   * Initialize enhanced features (version detection, feature flags, transports).
   * Call this after construction if autoDetectVersion is true.
   */
  async initialize(): Promise<void> {
    // Initialize transport if configured
    if (this.transportType === "websocket" && this.websocketConfig) {
      this.websocketTransport = createWebSocketTransport({
        ...this.websocketConfig,
        logger: this.logger,
      });
      await this.websocketTransport.connect();
      this.logger.info(`WebSocket transport connected for ${this.platform}`);
    } else if (this.transportType === "sse" && this.sseConfig) {
      this.sseTransport = createSSETransport({
        ...this.sseConfig,
        logger: this.logger,
      });
      await this.sseTransport.connect();
      this.logger.info(`SSE transport connected for ${this.platform}`);
    }

    if (this.featureFlags) {
      await this.featureFlags.initialize();
    }

    if (this.autoDetectVersion && this.versionDetector) {
      try {
        const version = await this.versionDetector.detect();
        this.detectedVersion = {
          platform: version.platform,
          version: version.version,
          detectedAt: version.detectedAt,
          detectionMethod: version.detectionMethod,
          capabilities: version.capabilities,
        };
        this.logger.info(`Detected ${this.platform} version: ${version.version}`, {
          method: version.detectionMethod,
          capabilities: version.capabilities,
        });
      } catch (error) {
        this.logger.warn(`Version detection failed for ${this.platform}`, {
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }

    if (this.compatLayer) {
      this.logger.debug(`Compat layer initialized for ${this.platform}`, {
        mode: this.compatLayer.getMode(),
      });
    }
  }

  /**
   * Get detected version info.
   */
  getVersionInfo(): VersionInfo | null {
    return this.detectedVersion;
  }

  /**
   * Force version re-detection.
   */
  async refreshVersion(): Promise<VersionInfo | null> {
    if (!this.versionDetector) return null;
    const version = await this.versionDetector.refresh();
    this.detectedVersion = {
      platform: version.platform,
      version: version.version,
      detectedAt: version.detectedAt,
      detectionMethod: version.detectionMethod,
      capabilities: version.capabilities,
    };
    return this.detectedVersion;
  }

  /**
   * Get feature flags instance.
   */
  getFeatureFlags(): FeatureFlags | null {
    return this.featureFlags;
  }

  /**
   * Check if a feature is enabled.
   */
  isFeatureEnabled(name: string): boolean {
    return this.featureFlags?.isEnabled(name) ?? false;
  }

  /**
   * Get compat layer instance.
   */
  getCompatLayer(): CompatLayer | null {
    return this.compatLayer;
  }

  /**
   * Execute an operation through the compat layer (if available).
   */
  async executeWithCompat<T>(
    operation: "read" | "write" | "delete" | "list",
    params: unknown,
    options: {
      legacyFn: (transformedParams: unknown) => Promise<T>;
      modernFn: (transformedParams: unknown) => Promise<T>;
    }
  ): Promise<CompatResult<T>> {
    if (!this.compatLayer) {
      throw new Error("Compat layer not configured. Provide compatLayer in config.");
    }
    return this.compatLayer.execute(operation, params, options);
  }

  /**
   * Get current compat mode.
   */
  getCompatMode(): "legacy" | "modern" | null {
    return this.compatLayer?.getMode() ?? null;
  }

  /**
   * Set compat mode manually.
   */
  setCompatMode(mode: "auto" | "legacy" | "modern"): void {
    this.compatLayer?.setMode(mode);
  }

  /**
   * Get WebSocket transport instance.
   */
  getWebSocketTransport(): WebSocketTransport | null {
    return this.websocketTransport;
  }

  /**
   * Get SSE transport instance.
   */
  getSSETransport(): SSETransport | null {
    return this.sseTransport;
  }

  /**
   * Get current transport type.
   */
  getTransportType(): TransportType {
    return this.transportType;
  }

  /**
   * Disconnect all transports.
   */
  async disconnect(): Promise<void> {
    if (this.websocketTransport) {
      await this.websocketTransport.disconnect();
      this.websocketTransport = null;
    }
    if (this.sseTransport) {
      await this.sseTransport.disconnect();
      this.sseTransport = null;
    }
  }

  /**
   * Makes an HTTP request with automatic retry, rate limiting, and error handling.
   * Enhanced with feature flag checks and version-aware behavior.
   */
  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    // Check feature flag for request interception
    if (this.featureFlags?.isEnabled("intercept_requests")) {
      this.logger.debug("Request intercepted by feature flag", { path });
    }

    const url = this.buildUrl(path, options.params);
    const { body, params: _params, ...fetchOptions } = options;

    const init: RequestInit = {
      ...fetchOptions,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...this.headers,
        ...(fetchOptions.headers as Record<string, string> | undefined),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(this.timeoutMs),
    };

    let lastError: ApiError | undefined;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      await this.rateLimiter.acquire();

      if (attempt > 0) {
        const backoff = this.calculateBackoff(attempt, lastError);
        this.logger.debug(`Retry ${attempt}/${this.maxRetries} after ${backoff}ms`, {
          url,
          statusCode: lastError?.statusCode,
        });
        await new Promise((resolve) => setTimeout(resolve, backoff));
      }

      try {
        const response = await fetch(url, init);

        if (!response.ok) {
          const errorBody = await response.text().catch(() => "");
          const message = this.parseErrorMessage(errorBody, response.statusText);
          const retryable = isRetryableStatus(response.status);

          lastError = new ApiError(message, response.status, retryable);

          if (retryable && attempt < this.maxRetries) {
            continue;
          }

          throw lastError;
        }

        if (response.status === 204) {
          return undefined as T;
        }

        return (await response.json()) as T;
      } catch (error) {
        if (error instanceof ApiError) {
          throw error;
        }

        // Network or timeout errors
        const message = error instanceof Error ? error.message : "Network request failed";
        lastError = new ApiError(message, 0, true);

        if (attempt < this.maxRetries) {
          continue;
        }

        throw lastError;
      }
    }

    throw lastError ?? new ApiError("Request failed after retries", 0);
  }

  /** Shorthand for GET requests */
  async get<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    return this.request<T>(path, { method: "GET", params });
  }

  /** Shorthand for POST requests */
  async post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, { method: "POST", body });
  }

  /** Shorthand for PUT requests */
  async put<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, { method: "PUT", body });
  }

  /** Shorthand for PATCH requests */
  async patch<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, { method: "PATCH", body });
  }

  /** Shorthand for DELETE requests */
  async delete<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    return this.request<T>(path, { method: "DELETE", params });
  }

  private buildUrl(path: string, params?: Record<string, string | number | boolean | undefined>): string {
    const url = new URL(path.startsWith("http") ? path : `${this.baseUrl}/${path.replace(/^\/+/, "")}`);

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) {
          url.searchParams.set(key, String(value));
        }
      }
    }

    return url.toString();
  }

  private calculateBackoff(attempt: number, lastError?: ApiError): number {
    const base = lastError?.statusCode === 429 ? BASE_BACKOFF_MS * 2 : BASE_BACKOFF_MS;
    const exponential = base * Math.pow(2, attempt - 1);
    const jitter = Math.random() * BASE_BACKOFF_MS;
    return Math.min(exponential + jitter, 30_000);
  }

  private parseErrorMessage(body: string, fallback: string): string {
    try {
      const parsed: unknown = JSON.parse(body);
      if (typeof parsed === "object" && parsed !== null) {
        const obj = parsed as Record<string, unknown>;
        if (typeof obj["message"] === "string") return obj["message"];
        if (typeof obj["error"] === "string") return obj["error"];
        if (typeof obj["error_description"] === "string") return obj["error_description"] as string;
        if (typeof obj["errors"] === "object" && obj["errors"] !== null) {
          return JSON.stringify(obj["errors"]);
        }
      }
    } catch {
      // body wasn't JSON
    }
    return body || fallback;
  }
}

/**
 * Compatibility result type for compat layer operations.
 */
export interface CompatResult<T> {
  data: T;
  modeUsed: "legacy" | "modern";
  warnings: string[];
}