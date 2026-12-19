/**
 * Runtime platform version detection for CMS APIs.
 * Detects API versions from headers, endpoints, and capability probes.
 */

import type { Logger } from "./logger.js";
import { createLogger } from "./logger.js";

export interface PlatformVersion {
  platform: string;
  version: string;
  detectedAt: string;
  detectionMethod: "header" | "endpoint" | "capability" | "env";
  capabilities: string[];
  rawData?: Record<string, unknown>;
}

export interface VersionDetectionConfig {
  platform: string;
  baseUrl: string;
  headers?: Record<string, string>;
  timeoutMs?: number;
  logger?: Logger;
}

/**
 * Version detector for CMS platforms.
 * Supports multiple detection strategies per platform.
 */
export class VersionDetector {
  private readonly config: VersionDetectionConfig;
  private readonly logger: Logger;
  private cachedVersion: PlatformVersion | null = null;

  constructor(config: VersionDetectionConfig) {
    this.config = {
      timeoutMs: 10_000,
      ...config,
    };
    this.logger = config.logger ?? createLogger(`version-detector:${config.platform}`);
  }

  /**
   * Detect platform version using all available strategies.
   * Returns cached result on subsequent calls.
   */
  async detect(): Promise<PlatformVersion> {
    if (this.cachedVersion) {
      return this.cachedVersion;
    }

    const detectors = this.getDetectors();
    let lastError: Error | null = null;

    for (const detector of detectors) {
      try {
        const version = await detector();
        this.cachedVersion = version;
        this.logger.info(`Detected ${this.config.platform} version: ${version.version}`, {
          method: version.detectionMethod,
          capabilities: version.capabilities,
        });
        return version;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        this.logger.debug(`Detector ${detector.name} failed`, { error: lastError.message });
      }
    }

    // Fallback to env-based detection
    try {
      const envVersion = await this.detectFromEnv();
      this.cachedVersion = envVersion;
      return envVersion;
    } catch {
      // Env detection failed, will throw below
    }

    throw lastError ?? new Error(`Failed to detect version for ${this.config.platform}`);
  }

  /**
   * Force re-detection (clears cache).
   */
  async refresh(): Promise<PlatformVersion> {
    this.cachedVersion = null;
    return this.detect();
  }

  /**
   * Get cached version if available.
   */
  getCached(): PlatformVersion | null {
    return this.cachedVersion;
  }

  /**
   * Check if version satisfies a minimum requirement (semver-style).
   */
  async satisfies(minVersion: string): Promise<boolean> {
    const version = await this.detect();
    return this.compareVersions(version.version, minVersion) >= 0;
  }

  /**
   * Check if version is at least a major version.
   */
  async atLeastMajor(major: number): Promise<boolean> {
    const version = await this.detect();
    const parsed = this.parseVersion(version.version);
    return parsed.major >= major;
  }

  /**
   * Get platform-specific detectors in priority order.
   */
  private getDetectors(): Array<() => Promise<PlatformVersion>> {
    const platform = this.config.platform.toLowerCase();

    switch (platform) {
      case "wordpress":
      case "yoast":
        return [
          () => this.detectWordPress(),
          () => this.detectFromEnv(),
        ];
      case "woocommerce":
        return [
          () => this.detectWooCommerce(),
          () => this.detectWordPress(), // WC runs on WP, try WP detection as fallback
          () => this.detectFromEnv(),
        ];
      case "shopify":
        return [
          () => this.detectShopify(),
          () => this.detectFromEnv(),
        ];
      case "ghost":
        return [
          () => this.detectGhost(),
          () => this.detectFromEnv(),
        ];
      case "webflow":
        return [
          () => this.detectWebflow(),
          () => this.detectFromEnv(),
        ];
      case "payload":
        return [
          () => this.detectPayload(),
          () => this.detectFromEnv(),
        ];
      case "wix":
        return [
          () => this.detectWix(),
          () => this.detectFromEnv(),
        ];
      case "framer":
        return [
          () => this.detectFramer(),
          () => this.detectFromEnv(),
        ];
      case "contentful":
        return [
          () => this.detectContentful(),
          () => this.detectFromEnv(),
        ];
      case "strapi":
        return [
          () => this.detectStrapi(),
          () => this.detectFromEnv(),
        ];
      case "sanity":
        return [
          () => this.detectSanity(),
          () => this.detectFromEnv(),
        ];
      default:
        return [() => this.detectGeneric()];
    }
  }

  // ─── Platform-Specific Detectors ────────────────────────────────────────

  private async detectWordPress(): Promise<PlatformVersion> {
    // Try REST API index endpoint
    const response = await this.fetchWithTimeout(`${this.config.baseUrl}/wp-json/`);
    if (response.ok) {
      const data = await response.json() as Record<string, unknown>;
      const version = data["version"] as string ?? "unknown";
      const namespace = data["namespaces"] as string[] ?? [];
      const capabilities = this.extractWPCaps(namespace);

      return {
        platform: "wordpress",
        version,
        detectedAt: new Date().toISOString(),
        detectionMethod: "endpoint",
        capabilities,
        rawData: { namespaces: namespace },
      };
    }

    // Try wp/v2/types endpoint for version info
    const typesResponse = await this.fetchWithTimeout(`${this.config.baseUrl}/wp-json/wp/v2/types`);
    if (typesResponse.ok) {
      return {
        platform: "wordpress",
        version: "6.0+",
        detectedAt: new Date().toISOString(),
        detectionMethod: "endpoint",
        capabilities: ["rest-api-v2"],
      };
    }

    throw new Error("WordPress REST API not accessible");
  }

  private async detectWooCommerce(): Promise<PlatformVersion> {
    const response = await this.fetchWithTimeout(`${this.config.baseUrl}/wp-json/wc/v3/`);
    if (response.ok) {
      const data = await response.json() as Record<string, unknown>;
      const version = data["version"] as string ?? "unknown";

      return {
        platform: "woocommerce",
        version,
        detectedAt: new Date().toISOString(),
        detectionMethod: "endpoint",
        capabilities: ["rest-api-v3", "hpos:unknown"],
        rawData: data,
      };
    }

    throw new Error("WooCommerce REST API not accessible");
  }

  private async detectShopify(): Promise<PlatformVersion> {
    // Shopify uses versioned API paths - check from headers
    const response = await this.fetchWithTimeout(`${this.config.baseUrl}/shop.json`);
    if (response.ok) {
      const shop = await response.json() as Record<string, unknown>;
      const apiVersion = response.headers.get("X-Shopify-API-Version") ?? "unknown";

      return {
        platform: "shopify",
        version: apiVersion,
        detectedAt: new Date().toISOString(),
        detectionMethod: "header",
        capabilities: ["admin-api", "graphql-api"],
        rawData: { shopDomain: shop["domain"], plan: shop["plan_name"] },
      };
    }

    throw new Error("Shopify API not accessible");
  }

  private async detectGhost(): Promise<PlatformVersion> {
    // Ghost Admin API
    const response = await this.fetchWithTimeout(`${this.config.baseUrl}/ghost/api/admin/site/`);
    if (response.ok) {
      const data = await response.json() as Record<string, unknown>;
      const site = data["site"] as Record<string, unknown> ?? {};
      const version = site["version"] as string ?? "unknown";

      return {
        platform: "ghost",
        version,
        detectedAt: new Date().toISOString(),
        detectionMethod: "endpoint",
        capabilities: ["admin-api", "content-api", "lexical-editor"],
        rawData: site,
      };
    }

    throw new Error("Ghost Admin API not accessible");
  }

  private async detectWebflow(): Promise<PlatformVersion> {
    const response = await this.fetchWithTimeout(`${this.config.baseUrl}/v2/sites`);
    if (response.ok) {
      const data = await response.json() as Record<string, unknown>;
      const sites = data["sites"] as unknown[] ?? [];

      return {
        platform: "webflow",
        version: "v2",
        detectedAt: new Date().toISOString(),
        detectionMethod: "endpoint",
        capabilities: ["data-api-v2", `sites-count-${sites.length}`],
        rawData: { sitesCount: sites.length },
      };
    }

    throw new Error("Webflow Data API not accessible");
  }

  private async detectPayload(): Promise<PlatformVersion> {
    const response = await this.fetchWithTimeout(`${this.config.baseUrl}/api/`);
    if (response.ok) {
      const data = await response.json() as Record<string, unknown>;

      return {
        platform: "payload",
        version: data["version"] as string ?? "3.x",
        detectedAt: new Date().toISOString(),
        detectionMethod: "endpoint",
        capabilities: ["local-api", "rest-api"],
        rawData: data,
      };
    }

    throw new Error("Payload API not accessible");
  }

  private async detectWix(): Promise<PlatformVersion> {
    const response = await this.fetchWithTimeout(`${this.config.baseUrl}/wix-data/v2/collections`);
    if (response.ok) {
      const data = await response.json() as Record<string, unknown>;

      return {
        platform: "wix",
        version: "v2",
        detectedAt: new Date().toISOString(),
        detectionMethod: "endpoint",
        capabilities: ["data-api-v2", "wql"],
        rawData: data,
      };
    }

    throw new Error("Wix Data API not accessible");
  }

  private async detectFramer(): Promise<PlatformVersion> {
    // Framer uses WebSocket - can't detect via HTTP easily
    // Try env-based version first
    try {
      return await this.detectFromEnv();
    } catch {
      return {
        platform: "framer",
        version: "unknown",
        detectedAt: new Date().toISOString(),
        detectionMethod: "env",
        capabilities: ["websocket-api", "server-api"],
      };
    }
  }

  private async detectContentful(): Promise<PlatformVersion> {
    const spaceId = this.extractSpaceId();
    if (!spaceId) throw new Error("Contentful space ID not configured");

    const response = await this.fetchWithTimeout(`https://api.contentful.com/spaces/${spaceId}/environments`);
    if (response.ok) {
      const data = await response.json() as Record<string, unknown>;
      const environments = data["items"] as unknown[] ?? [];

      return {
        platform: "contentful",
        version: "cma-current",
        detectedAt: new Date().toISOString(),
        detectionMethod: "endpoint",
        capabilities: ["cma", "cda", "graphql", `environments-${environments.length}`],
        rawData: { environmentsCount: environments.length },
      };
    }

    throw new Error("Contentful CMA not accessible");
  }

  private async detectStrapi(): Promise<PlatformVersion> {
    const response = await this.fetchWithTimeout(`${this.config.baseUrl}/api/content-type-builder/content-types`);
    if (response.ok) {
      const data = await response.json() as Record<string, unknown>;
      const types = data["data"] as unknown[] ?? [];

      // Check response format to detect v4 vs v5
      const isV5 = types.length > 0 && "documentId" in (types[0] as Record<string, unknown>);

      return {
        platform: "strapi",
        version: isV5 ? "5.x" : "4.x",
        detectedAt: new Date().toISOString(),
        detectionMethod: "capability",
        capabilities: ["rest-api", `document-service-${isV5}`, `entity-service-${!isV5}`],
        rawData: { contentTypesCount: types.length },
      };
    }

    throw new Error("Strapi API not accessible");
  }

  private async detectSanity(): Promise<PlatformVersion> {
    const projectId = this.extractSanityProjectId();
    if (!projectId) throw new Error("Sanity project ID not configured");

    const response = await this.fetchWithTimeout(`https://${projectId}.api.sanity.io/v2024-01-01/data/query/production?query=*[_type=="sanity.imageAsset"][0..0]`);
    if (response.ok) {
      return {
        platform: "sanity",
        version: "v2024-01-01",
        detectedAt: new Date().toISOString(),
        detectionMethod: "endpoint",
        capabilities: ["content-lake", "groq", "live-content-api"],
        rawData: { projectId },
      };
    }

    throw new Error("Sanity Content Lake API not accessible");
  }

  private async detectGeneric(): Promise<PlatformVersion> {
    const response = await this.fetchWithTimeout(this.config.baseUrl);
    return {
      platform: this.config.platform,
      version: "unknown",
      detectedAt: new Date().toISOString(),
      detectionMethod: "endpoint",
      capabilities: [],
      rawData: { status: response.status },
    };
  }

  private async detectFromEnv(): Promise<PlatformVersion> {
    const envVersion = process.env[`${this.config.platform.toUpperCase()}_VERSION`];
    if (envVersion) {
      return {
        platform: this.config.platform,
        version: envVersion,
        detectedAt: new Date().toISOString(),
        detectionMethod: "env",
        capabilities: [],
      };
    }
    throw new Error(`No ${this.config.platform.toUpperCase()}_VERSION environment variable set`);
  }

  // ─── Helpers ────────────────────────────────────────────────────────────

  private async fetchWithTimeout(url: string): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeoutMs);

    try {
      return await fetch(url, {
        headers: this.config.headers,
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private extractWPCaps(namespaces: string[]): string[] {
    const caps = ["rest-api-v2"];
    if (namespaces.some(n => n.startsWith("wc/"))) caps.push("woocommerce");
    if (namespaces.some(n => n.startsWith("yoast/"))) caps.push("yoast-seo");
    if (namespaces.some(n => n.startsWith("acf/"))) caps.push("acf");
    return caps;
  }

  private extractSpaceId(): string | null {
    // Try to extract from baseUrl or headers
    const url = new URL(this.config.baseUrl);
    if (url.pathname.includes("/spaces/")) {
      return url.pathname.split("/spaces/")[1]?.split("/")[0] ?? null;
    }
    return this.config.headers?.["X-Contentful-Space-Id"] ?? null;
  }

  private extractSanityProjectId(): string | null {
    const url = new URL(this.config.baseUrl);
    return url.hostname.split(".")[0] ?? null;
  }

  private parseVersion(version: string): { major: number; minor: number; patch: number } {
    const match = version.match(/^(\d+)\.(\d+)\.(\d+)/);
    if (match && match[1] && match[2] && match[3]) {
      return { major: parseInt(match[1], 10), minor: parseInt(match[2], 10), patch: parseInt(match[3], 10) };
    }
    const majorMatch = version.match(/^(\d+)/);
    if (majorMatch && majorMatch[1]) {
      return { major: parseInt(majorMatch[1], 10), minor: 0, patch: 0 };
    }
    return { major: 0, minor: 0, patch: 0 };
  }

  private compareVersions(a: string, b: string): number {
    const va = this.parseVersion(a);
    const vb = this.parseVersion(b);
    if (va.major !== vb.major) return va.major - vb.major;
    if (va.minor !== vb.minor) return va.minor - vb.minor;
    return va.patch - vb.patch;
  }
}

/**
 * Factory function to create a version detector for a platform.
 */
export function createVersionDetector(config: VersionDetectionConfig): VersionDetector {
  return new VersionDetector(config);
}