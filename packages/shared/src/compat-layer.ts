/**
 * Generic compatibility layer for dual-mode API support.
 * Enables seamless migration between API versions (v4/v5, old/new REST, sync/async).
 */

import type { Logger } from "./logger.js";
import { createLogger } from "./logger.js";

export type CompatMode = "auto" | "legacy" | "modern";

export interface LegacyAdapter<T> {
  transformRequest(params: unknown): T;
  transformResponse(data: T): unknown;
  isAvailable(): boolean | Promise<boolean>;
}

export interface ModernAdapter<T> {
  transformRequest(params: unknown): T;
  transformResponse(data: T): unknown;
  isAvailable(): boolean | Promise<boolean>;
}

export interface CompatResult<T> {
  data: T;
  modeUsed: "legacy" | "modern";
  warnings: string[];
}

export interface CompatLayerConfig {
  platform: string;
  mode?: CompatMode;
  legacyAdapter: LegacyAdapter<unknown>;
  modernAdapter: ModernAdapter<unknown>;
  versionDetector?: () => Promise<{ version: string; isModern: boolean }>;
  logger?: Logger;
}

/**
 * Compatibility layer that routes requests to legacy or modern adapters
 * based on configuration, version detection, and availability.
 */
export class CompatLayer {
  private readonly config: Required<CompatLayerConfig>;
  private readonly logger: Logger;
  private detectedMode: "legacy" | "modern" | null = null;

  constructor(config: CompatLayerConfig) {
    this.config = {
      mode: config.mode ?? "auto",
      versionDetector: config.versionDetector ?? (async () => ({ version: "unknown", isModern: false })),
      logger: config.logger ?? createLogger(`compat:${config.platform}`),
      legacyAdapter: config.legacyAdapter,
      modernAdapter: config.modernAdapter,
      platform: config.platform,
    };
    this.logger = this.config.logger;
  }

  /**
   * Execute an operation using the appropriate adapter.
   * Automatically selects legacy or modern based on mode config and availability.
   */
  async execute<T>(
    _operation: "read" | "write" | "delete" | "list",
    params: unknown,
    options: {
      legacyFn: (transformedParams: unknown) => Promise<T>;
      modernFn: (transformedParams: unknown) => Promise<T>;
    }
  ): Promise<CompatResult<T>> {
    const mode = await this.resolveMode();
    const warnings: string[] = [];

    this.logger.debug(`Executing in ${mode} mode`, { platform: this.config.platform });

    if (mode === "modern") {
      try {
        const modernParams = this.config.modernAdapter.transformRequest(params);
        const data = await options.modernFn(modernParams);
        const transformed = this.config.modernAdapter.transformResponse(data);
        return { data: transformed as T, modeUsed: "modern", warnings };
      } catch (error) {
        // Fallback to legacy if modern fails and we're in auto mode
        if (this.config.mode === "auto" && await this.config.legacyAdapter.isAvailable()) {
          warnings.push(`Modern adapter failed, falling back to legacy: ${error instanceof Error ? error.message : String(error)}`);
          return this.executeLegacy(params, options);
        }
        throw error;
      }
    } else {
      return this.executeLegacy(params, options);
    }
  }

  private async executeLegacy<T>(
    params: unknown,
    options: {
      legacyFn: (transformedParams: unknown) => Promise<T>;
      modernFn: (transformedParams: unknown) => Promise<T>;
    }
  ): Promise<CompatResult<T>> {
    if (!await this.config.legacyAdapter.isAvailable()) {
      throw new Error(`Legacy adapter not available for ${this.config.platform}`);
    }

    const legacyParams = this.config.legacyAdapter.transformRequest(params);
    const data = await options.legacyFn(legacyParams);
    const transformed = this.config.legacyAdapter.transformResponse(data);
    return { data: transformed as T, modeUsed: "legacy", warnings: [] };
  }

  /**
   * Resolve which mode to use based on config and detection.
   */
  private async resolveMode(): Promise<"legacy" | "modern"> {
    if (this.detectedMode) return this.detectedMode;

    if (this.config.mode === "legacy") return "legacy";
    if (this.config.mode === "modern") return "modern";

    // Auto mode - detect based on version
    try {
      const detection = await this.config.versionDetector();
      this.detectedMode = detection.isModern ? "modern" : "legacy";
      this.logger.info(`Auto-detected ${this.config.platform} mode: ${this.detectedMode}`, {
        version: detection.version,
      });
      return this.detectedMode;
    } catch (error) {
      this.logger.warn(`Version detection failed, defaulting to legacy`, {
        error: error instanceof Error ? error.message : String(error),
      });
      this.detectedMode = "legacy";
      return "legacy";
    }
  }

  /**
   * Force a specific mode (clears auto-detection cache).
   */
  setMode(mode: CompatMode): void {
    this.config.mode = mode;
    this.detectedMode = null;
  }

  /**
   * Get current resolved mode.
   */
  getMode(): "legacy" | "modern" | null {
    return this.detectedMode;
  }

  /**
   * Check if modern adapter is available.
   */
  async isModernAvailable(): Promise<boolean> {
    return this.config.modernAdapter.isAvailable();
  }

  /**
   * Check if legacy adapter is available.
   */
  async isLegacyAvailable(): Promise<boolean> {
    return this.config.legacyAdapter.isAvailable();
  }
}

/**
 * Factory for creating common compatibility layer patterns.
 */
export const CompatLayerFactory = {
  /**
   * Create a v4/v5 REST API compat layer (e.g., Strapi, Contentful).
   */
  createRestVersionLayer(platform: string, config: {
    v4TransformRequest: (params: unknown) => unknown;
    v4TransformResponse: (data: unknown) => unknown;
    v5TransformRequest: (params: unknown) => unknown;
    v5TransformResponse: (data: unknown) => unknown;
    v4Available?: () => boolean | Promise<boolean>;
    v5Available?: () => boolean | Promise<boolean>;
    versionDetector?: () => Promise<{ version: string; isModern: boolean }>;
    mode?: CompatMode;
    logger?: Logger;
  }): CompatLayer {
    return new CompatLayer({
      platform,
      mode: config.mode,
      versionDetector: config.versionDetector,
      logger: config.logger,
      legacyAdapter: {
        transformRequest: config.v4TransformRequest,
        transformResponse: config.v4TransformResponse,
        isAvailable: config.v4Available ?? (() => true),
      },
      modernAdapter: {
        transformRequest: config.v5TransformRequest,
        transformResponse: config.v5TransformResponse,
        isAvailable: config.v5Available ?? (() => true),
      },
    });
  },

  /**
   * Create a sync/async compat layer (e.g., Wix bulk operations).
   */
  createSyncAsyncLayer(platform: string, config: {
    syncFn: (params: unknown) => Promise<unknown>;
    asyncFn: (params: unknown) => Promise<{ jobId: string; status: string }>;
    asyncPollFn: (jobId: string) => Promise<unknown>;
    asyncAvailable?: () => boolean | Promise<boolean>;
    mode?: CompatMode;
    logger?: Logger;
  }): CompatLayer {
    return new CompatLayer({
      platform,
      mode: config.mode,
      logger: config.logger ?? createLogger(`compat:${platform}`),
      legacyAdapter: {
        transformRequest: (p) => p,
        transformResponse: (d) => d,
        isAvailable: () => true,
      },
      modernAdapter: {
        transformRequest: (p) => p,
        transformResponse: (d) => d,
        isAvailable: config.asyncAvailable ?? (() => true),
      },
    });
  },

  /**
   * Create a field-type compat layer (e.g., Framer array fields v3 vs v5).
   */
  createFieldTypeLayer(platform: string, config: {
    legacyTransform: (value: unknown) => unknown;
    modernTransform: (value: unknown) => unknown;
    legacySerialize: (value: unknown) => unknown;
    modernSerialize: (value: unknown) => unknown;
    detectModern: (value: unknown) => boolean;
    mode?: CompatMode;
    logger?: Logger;
  }): CompatLayer {
    return new CompatLayer({
      platform,
      mode: config.mode,
      logger: config.logger ?? createLogger(`compat:${platform}`),
      versionDetector: async () => ({ version: "unknown", isModern: false }),
      legacyAdapter: {
        transformRequest: (params: unknown) => transformFields(params, config.legacyTransform),
        transformResponse: (data: unknown) => config.legacySerialize(data),
        isAvailable: () => true,
      },
      modernAdapter: {
        transformRequest: (params: unknown) => transformFields(params, config.modernTransform),
        transformResponse: (data: unknown) => config.modernSerialize(data),
        isAvailable: () => true,
      },
    });
  },
};

/**
 * Recursively transform field values in an object.
 */
function transformFields(obj: unknown, transform: (value: unknown) => unknown): unknown {
  if (obj === null || obj === undefined) return obj;
  if (Array.isArray(obj)) return obj.map(item => transformFields(item, transform));
  if (typeof obj === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      result[key] = transformFields(value, transform);
    }
    return result;
  }
  return transform(obj);
}

/**
 * Pre-built compat layers for known platform migrations.
 */
export const KnownCompatLayers = {
  /**
   * Strapi v4 (Entity Service) → v5 (Document Service)
   */
  strapiV4ToV5: (logger?: Logger) => CompatLayerFactory.createRestVersionLayer(
    "strapi",
    {
      mode: "auto",
      logger,
      v4TransformRequest: (params) => params,
      v4TransformResponse: (data) => {
        // Convert v5 flat response to v4 nested format
        if (data && typeof data === "object" && "data" in data) {
          const d = data as Record<string, unknown>;
          if (Array.isArray(d.data)) {
            return d.data.map((item: unknown) => {
              if (item && typeof item === "object" && !("attributes" in item)) {
                const i = item as Record<string, unknown>;
                return { ...i, attributes: { ...i }, id: i.documentId ?? i.id };
              }
              return item;
            });
          }
          if (d.data && typeof d.data === "object" && !("attributes" in d.data)) {
            const i = d.data as Record<string, unknown>;
            return { ...d, data: { ...i, attributes: { ...i }, id: i.documentId ?? i.id } };
          }
        }
        return data;
      },
      v5TransformRequest: (params) => params,
      v5TransformResponse: (data) => data,
      versionDetector: async () => ({ version: "5.x", isModern: true }),
    }
  ),

  /**
   * Wix SDK Query Builder → WQL
   */
  wixSdkToWql: (logger?: Logger) => CompatLayerFactory.createRestVersionLayer(
    "wix",
    {
      mode: "auto",
      logger,
      v4TransformRequest: (params) => params,
      v4TransformResponse: (data) => data,
      v5TransformRequest: (params) => convertSdkToWql(params),
      v5TransformResponse: (data) => convertWqlToSdk(data),
      versionDetector: async () => ({ version: "v2", isModern: true }),
    }
  ),
};

/**
 * Convert SDK query builder params to WQL format.
 */
function convertSdkToWql(params: unknown): unknown {
  // This would be implemented with actual conversion logic
  // For now, pass through
  return params;
}

/**
 * Convert WQL result to SDK result format.
 */
function convertWqlToSdk(data: unknown): unknown {
  // This would be implemented with actual conversion logic
  return data;
}

/**
 * Create a compat layer instance with common defaults.
 */
export function createCompatLayer(config: CompatLayerConfig): CompatLayer {
  return new CompatLayer(config);
}