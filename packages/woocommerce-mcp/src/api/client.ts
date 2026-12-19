/**
 * WooCommerce REST API v3 client.
 *
 * Handles authentication (OAuth 1.0a for HTTP, Basic Auth for HTTPS),
 * retry with backoff, rate limiting, and pagination.
 * Now with HPOS support, MCP beta, block checkout, COGS, multi-package shipping.
 */

import { ApiClient, createLogger, type Logger, createVersionDetector, createFeatureFlags, type FeatureFlagsOptions } from "@cmsmcp/shared";
import { isHttps, basicAuthHeader, signOAuth } from "./auth.js";
import type { WooConfig, WooBatchRequest, WooBatchResponse } from "../types/index.js";

const API_PATH = "/wp-json/wc/v3";
const DEFAULT_RATE_LIMIT = 25;

export interface HPOSStatus {
  enabled: boolean;
  migration_completed: boolean;
  sync_enabled: boolean;
  tables_exist: boolean;
}

export interface BlockCheckoutConfig {
  enabled: boolean;
  terms_and_conditions_page_id?: number;
  privacy_policy_page_id?: number;
}

export interface COGSData {
  cost: string;
  margin?: number;
}

export interface MultiPackageShipping {
  packages: Array<{
    package_id: string;
    tracking_number?: string;
    tracking_provider?: string;
    items: Array<{ item_id: number; quantity: number }>;
  }>;
}

export interface MCPBetaStatus {
  enabled: boolean;
  version?: string;
  exposed_abilities?: string[];
}

export interface WCVersionInfo {
  version: string;
  hpos: HPOSStatus;
  block_checkout: BlockCheckoutConfig;
  mcp_beta?: MCPBetaStatus;
  cogs_enabled: boolean;
  multi_package_shipping_enabled: boolean;
}

export class WooClient {
  private readonly apiClient: ApiClient;
  private readonly config: WooConfig;
  private readonly useBasicAuth: boolean;
  private readonly logger: Logger;
  private readonly versionDetector: ReturnType<typeof createVersionDetector>;
  private readonly featureFlags: ReturnType<typeof createFeatureFlags>;
  private detectedVersion: WCVersionInfo | null = null;

  constructor(config: WooConfig) {
    this.config = config;
    this.useBasicAuth = isHttps(config.url);
    this.logger = createLogger("woocommerce");

    const baseUrl = `${config.url.replace(/\/+$/, "")}${API_PATH}`;

    // For HTTPS, we pass Basic Auth header to the shared ApiClient.
    // For HTTP, we sign each request URL with OAuth (handled in request methods).
    this.apiClient = new ApiClient(
      {
        baseUrl,
        headers: this.useBasicAuth
          ? { Authorization: basicAuthHeader(config.consumerKey, config.consumerSecret) }
          : {},
        maxRetries: 3,
        rateLimitPerSecond: config.rateLimitPerSecond ?? DEFAULT_RATE_LIMIT,
        timeoutMs: 30_000,
      },
      this.logger,
    );

    // Initialize version detector
    this.versionDetector = createVersionDetector({
      platform: "woocommerce",
      baseUrl: this.config.url,
      headers: this.useBasicAuth
        ? { Authorization: basicAuthHeader(config.consumerKey, config.consumerSecret) }
        : {},
      logger: this.logger,
    });

    // Initialize feature flags
    const featureFlagsConfig: FeatureFlagsOptions = {
      platform: "woocommerce",
      config: {
        woocommerce_hpos_tools: true,
        woocommerce_mcp_beta: false,
        woocommerce_block_checkout: true,
        woocommerce_cogs: false,
        woocommerce_multi_package_shipping: false,
        woocommerce_analytics: true,
        woocommerce_hpos_management: false,
      },
    };
    this.featureFlags = createFeatureFlags(featureFlagsConfig);

    this.logger.info("WooCommerce client initialized", {
      url: config.url,
      authMethod: this.useBasicAuth ? "Basic Auth (HTTPS)" : "OAuth 1.0a (HTTP)",
    });
  }

  /**
   * Initialize version detection and feature flags.
   * Call this after construction.
   */
  async initialize(): Promise<void> {
    await this.featureFlags.initialize();

    try {
      const version = await this.versionDetector.detect();
      this.detectedVersion = await this.detectWCVersionInfo(version);
      this.logger.info("Detected WooCommerce version", {
        version: this.detectedVersion.version,
        hpos_enabled: this.detectedVersion.hpos.enabled,
        block_checkout_enabled: this.detectedVersion.block_checkout.enabled,
        cogs_enabled: this.detectedVersion.cogs_enabled,
        multi_package_shipping_enabled: this.detectedVersion.multi_package_shipping_enabled,
      });
    } catch (error) {
      this.logger.warn("Version detection failed for WooCommerce", {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  /**
   * Detect WooCommerce-specific version info including HPOS, block checkout, etc.
   */
  private async detectWCVersionInfo(version: { version: string; capabilities: string[] }): Promise<WCVersionInfo> {
    const majorVersion = parseInt(version.version.split(".")[0], 10);

    // Default values
    const result: WCVersionInfo = {
      version: version.version,
      hpos: { enabled: false, migration_completed: false, sync_enabled: false, tables_exist: false },
      block_checkout: { enabled: false },
      cogs_enabled: false,
      multi_package_shipping_enabled: false,
    };

    try {
      // Get system status for HPOS info
      const sysStatus = await this.get<{ environment?: { hpops?: { enabled?: boolean; migration_completed?: boolean; sync_enabled?: boolean } } }>("system_status");
      if (sysStatus.environment?.hpops) {
        result.hpos = {
          enabled: sysStatus.environment.hpops.enabled ?? false,
          migration_completed: sysStatus.environment.hpops.migration_completed ?? false,
          sync_enabled: sysStatus.environment.hpops.sync_enabled ?? false,
          tables_exist: true,
        };
      }

      // Check block checkout
      const settings = await this.get<{ block_checkout?: { enabled?: boolean } }>("settings/products");
      if (settings.block_checkout) {
        result.block_checkout = { enabled: settings.block_checkout.enabled ?? false };
      }

      // Check COGS (WC 10.3+)
      if (majorVersion >= 10 || (majorVersion === 10 && parseInt(version.version.split(".")[1], 10) >= 3)) {
        result.cogs_enabled = true;
      }

      // Check multi-package shipping (WC 10.5+)
      if (majorVersion >= 10 || (majorVersion === 10 && parseInt(version.version.split(".")[1], 10) >= 5)) {
        result.multi_package_shipping_enabled = true;
      }

      // Check MCP beta (WC 10.3+)
      if (majorVersion >= 10 || (majorVersion === 10 && parseInt(version.version.split(".")[1], 10) >= 3)) {
        result.mcp_beta = { enabled: false, exposed_abilities: [] };
      }

    } catch (error) {
      this.logger.debug("Could not detect all WC features", { error: error instanceof Error ? error.message : String(error) });
    }

    return result;
  }

  /**
   * Get detected version info.
   */
  getVersionInfo(): WCVersionInfo | null {
    return this.detectedVersion;
  }

  /**
   * Get feature flags instance.
   */
  getFeatureFlags() {
    return this.featureFlags;
  }

  /**
   * Check if a feature is enabled.
   */
  isFeatureEnabled(name: string): boolean {
    return this.featureFlags.isEnabled(name);
  }

  /**
   * GET request with pagination support.
   */
  async get<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    if (this.useBasicAuth) {
      return this.apiClient.get<T>(path, params);
    }
    return this.oauthRequest<T>("GET", path, params);
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    if (this.useBasicAuth) {
      return this.apiClient.post<T>(path, body);
    }
    return this.oauthRequest<T>("POST", path, undefined, body);
  }

  async put<T>(path: string, body?: unknown): Promise<T> {
    if (this.useBasicAuth) {
      return this.apiClient.put<T>(path, body);
    }
    return this.oauthRequest<T>("PUT", path, undefined, body);
  }

  async delete<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    if (this.useBasicAuth) {
      return this.apiClient.delete<T>(path, params);
    }
    return this.oauthRequest<T>("DELETE", path, params);
  }

  async list<T>(
    path: string,
    params: Record<string, string | number | boolean | undefined> = {},
    page = 1,
    perPage = 25,
  ): Promise<T[]> {
    return this.get<T[]>(path, { ...params, page, per_page: perPage });
  }

  async batch(resource: string, operations: WooBatchRequest): Promise<WooBatchResponse> {
    return this.post<WooBatchResponse>(`${resource}/batch`, operations);
  }

  // ─── HPOS Management ────────────────────────────────────────────────

  /**
   * Get HPOS status.
   */
  async getHPOSStatus(): Promise<HPOSStatus> {
    return this.get<HPOSStatus>("hpos/status");
  }

  /**
   * Enable/disable HPOS sync.
   */
  async setHPOSSync(enabled: boolean): Promise<HPOSStatus> {
    return this.put<HPOSStatus>("hpos/sync", { enabled });
  }

  /**
   * Run HPOS migration.
   */
  async runHPOSMigration(): Promise<{ job_id: string; status: string }> {
    return this.post<{ job_id: string; status: string }>("hpos/migrate", {});
  }

  /**
   * Get HPOS migration status.
   */
  async getHPOSMigrationStatus(jobId: string): Promise<{ status: string; progress: number }> {
    return this.get<{ status: string; progress: number }>(`hpos/migrate/${jobId}`);
  }

  // ─── Block Checkout Management ────────────────────────────────────

  /**
   * Get block checkout configuration.
   */
  async getBlockCheckoutConfig(): Promise<BlockCheckoutConfig> {
    return this.get<BlockCheckoutConfig>("settings/checkout/block");
  }

  /**
   * Update block checkout configuration.
   */
  async updateBlockCheckoutConfig(config: Partial<BlockCheckoutConfig>): Promise<BlockCheckoutConfig> {
    return this.put<BlockCheckoutConfig>("settings/checkout/block", config);
  }

  // ─── COGS (Cost of Goods Sold) ────────────────────────────────────

  /**
   * Get COGS for a product.
   */
  async getProductCOGS(productId: number): Promise<COGSData> {
    return this.get<COGSData>(`products/${productId}/cogs`);
  }

  /**
   * Set COGS for a product.
   */
  async setProductCOGS(productId: number, cogs: COGSData): Promise<COGSData> {
    return this.put<COGSData>(`products/${productId}/cogs`, cogs);
  }

  /**
   * Get COGS report for products.
   */
  async getCOGSReport(params?: { category?: number; date_min?: string; date_max?: string }): Promise<Array<{ product_id: number; name: string; cost: string; margin: number }>> {
    return this.get<Array<{ product_id: number; name: string; cost: string; margin: number }>>("reports/cogs", params);
  }

  // ─── Multi-Package Shipping ───────────────────────────────────────

  /**
   * Create multi-package shipping for an order.
   */
  async createMultiPackageShipping(orderId: number, packages: MultiPackageShipping["packages"]): Promise<MultiPackageShipping> {
    return this.post<MultiPackageShipping>(`orders/${orderId}/multi-package-shipping`, { packages });
  }

  /**
   * Get multi-package shipping for an order.
   */
  async getMultiPackageShipping(orderId: number): Promise<MultiPackageShipping> {
    return this.get<MultiPackageShipping>(`orders/${orderId}/multi-package-shipping`);
  }

  /**
   * Update multi-package shipping for an order.
   */
  async updateMultiPackageShipping(orderId: number, packages: MultiPackageShipping["packages"]): Promise<MultiPackageShipping> {
    return this.put<MultiPackageShipping>(`orders/${orderId}/multi-package-shipping`, { packages });
  }

  // ─── MCP Beta Integration ────────────────────────────────────────

  /**
   * Get MCP beta status.
   */
  async getMCPBetaStatus(): Promise<MCPBetaStatus> {
    return this.get<MCPBetaStatus>("mcp/status");
  }

  /**
   * Enable/disable MCP beta.
   */
  async setMCPBetaEnabled(enabled: boolean): Promise<MCPBetaStatus> {
    return this.put<MCPBetaStatus>("mcp/enable", { enabled });
  }

  /**
   * List exposed MCP abilities.
   */
  async listMCPAbilities(): Promise<string[]> {
    return this.get<string[]>("mcp/abilities");
  }

  private async oauthRequest<T>(
    method: string,
    path: string,
    params?: Record<string, string | number | boolean | undefined>,
    body?: unknown,
  ): Promise<T> {
    const baseUrl = `${this.config.url.replace(/\/+$/, "")}${API_PATH}/${path.replace(/^\/+/, "")}`;
    const url = new URL(baseUrl);

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) {
          url.searchParams.set(key, String(value));
        }
      }
    }

    const signedUrl = signOAuth(method, url.toString(), this.config.consumerKey, this.config.consumerSecret);

    return this.apiClient.request<T>(signedUrl, {
      method,
      ...(body !== undefined ? { body } : {}),
    });
  }
}