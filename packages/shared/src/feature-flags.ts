/**
 * Feature flags system for config-driven tool enablement.
 * Allows enabling/disabling tools and features via environment variables or config.
 */

import type { Logger } from "./logger.js";
import { createLogger } from "./logger.js";

export interface FeatureFlagConfig {
  /** Feature flag name (e.g., "wordpress_abilities_api") */
  name: string;
  /** Human-readable description */
  description: string;
  /** Default value if not configured */
  defaultValue: boolean;
  /** Environment variable name (auto-derived if not provided) */
  envVar?: string;
  /** Category for grouping */
  category?: string;
  /** Whether this is experimental/unstable */
  experimental?: boolean;
  /** Dependencies on other flags */
  dependsOn?: string[];
}

export interface FeatureFlagState {
  name: string;
  enabled: boolean;
  source: "env" | "config" | "default";
  config?: FeatureFlagConfig;
}

export interface FeatureFlagsOptions {
  /** Platform prefix for env vars (e.g., "WORDPRESS") */
  platform?: string;
  /** Additional config source */
  config?: Record<string, boolean>;
  /** Logger instance */
  logger?: Logger;
  /** Custom flag definitions */
  flags?: FeatureFlagConfig[];
}

/**
 * Feature flags manager for runtime feature toggling.
 */
export class FeatureFlags {
  private readonly flags = new Map<string, FeatureFlagConfig>();
  private readonly states = new Map<string, FeatureFlagState>();
  private readonly logger: Logger;
  private readonly platform: string;
  private readonly config: Record<string, boolean>;
  private initialized = false;

  constructor(options: FeatureFlagsOptions = {}) {
    this.platform = options.platform?.toUpperCase() ?? "CMSMCP";
    this.config = options.config ?? {};
    this.logger = options.logger ?? createLogger(`feature-flags:${this.platform.toLowerCase()}`);

    // Register built-in flags
    this.registerBuiltInFlags();

    // Register custom flags
    if (options.flags) {
      for (const flag of options.flags) {
        this.register(flag);
      }
    }
  }

  /**
   * Initialize and evaluate all flags.
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    for (const [name, flag] of this.flags) {
      const state = this.evaluateFlag(name, flag);
      this.states.set(name, state);
      this.logger.debug(`Feature flag: ${name} = ${state.enabled}`, { source: state.source });
    }

    // Validate dependencies
    this.validateDependencies();

    this.initialized = true;
    this.logger.info(`Feature flags initialized: ${this.states.size} flags`);
  }

  /**
   * Check if a feature is enabled.
   */
  isEnabled(name: string): boolean {
    if (!this.initialized) {
      // Lazy initialization for convenience
      const flag = this.flags.get(name);
      if (flag) return this.evaluateFlag(name, flag).enabled;
      return false;
    }
    return this.states.get(name)?.enabled ?? false;
  }

  /**
   * Get the full state of a feature flag.
   */
  getState(name: string): FeatureFlagState | undefined {
    if (!this.initialized) this.initialize();
    return this.states.get(name);
  }

  /**
   * Get all feature flag states.
   */
  getAllStates(): FeatureFlagState[] {
    if (!this.initialized) this.initialize();
    return Array.from(this.states.values());
  }

  /**
   * Get enabled flags only.
   */
  getEnabled(): string[] {
    if (!this.initialized) this.initialize();
    return Array.from(this.states.entries())
      .filter(([, state]) => state.enabled)
      .map(([name]) => name);
  }

  /**
   * Get disabled flags only.
   */
  getDisabled(): string[] {
    if (!this.initialized) this.initialize();
    return Array.from(this.states.entries())
      .filter(([, state]) => !state.enabled)
      .map(([name]) => name);
  }

  /**
   * Get flags by category.
   */
  getByCategory(category: string): FeatureFlagState[] {
    if (!this.initialized) this.initialize();
    return Array.from(this.states.values())
      .filter(state => state.config?.category === category);
  }

  /**
   * Register a feature flag.
   */
  register(config: FeatureFlagConfig): void {
    if (this.flags.has(config.name)) {
      this.logger.warn(`Feature flag already registered: ${config.name}`);
      return;
    }
    this.flags.set(config.name, config);
  }

  /**
   * Register multiple feature flags.
   */
  registerAll(configs: FeatureFlagConfig[]): void {
    for (const config of configs) {
      this.register(config);
    }
  }

  /**
   * Enable a feature flag at runtime (overrides config).
   */
  enable(name: string): boolean {
    const state = this.states.get(name);
    if (!state) return false;
    state.enabled = true;
    state.source = "config";
    this.logger.info(`Feature flag enabled at runtime: ${name}`);
    return true;
  }

  /**
   * Disable a feature flag at runtime (overrides config).
   */
  disable(name: string): boolean {
    const state = this.states.get(name);
    if (!state) return false;
    state.enabled = false;
    state.source = "config";
    this.logger.info(`Feature flag disabled at runtime: ${name}`);
    return true;
  }

  /**
   * Reset a feature flag to its configured value.
   */
  reset(name: string): boolean {
    const flag = this.flags.get(name);
    const state = this.states.get(name);
    if (!flag || !state) return false;

    const newState = this.evaluateFlag(name, flag);
    state.enabled = newState.enabled;
    state.source = newState.source;
    this.logger.info(`Feature flag reset: ${name} = ${state.enabled}`);
    return true;
  }

  /**
   * Check if all dependencies of a flag are satisfied.
   */
  areDependenciesMet(name: string): boolean {
    const flag = this.flags.get(name);
    if (!flag?.dependsOn) return true;

    return flag.dependsOn.every(dep => this.isEnabled(dep));
  }

  /**
   * Get a summary for logging/debugging.
   */
  getSummary(): Record<string, { enabled: boolean; source: string; description: string }> {
    if (!this.initialized) this.initialize();
    const summary: Record<string, { enabled: boolean; source: string; description: string }> = {};
    for (const [name, state] of this.states) {
      summary[name] = {
        enabled: state.enabled,
        source: state.source,
        description: state.config?.description ?? "",
      };
    }
    return summary;
  }

  // ─── Private Methods ──────────────────────────────────────────────────

  private registerBuiltInFlags(): void {
    const builtInFlags: FeatureFlagConfig[] = [
      // WordPress flags
      {
        name: "wordpress_abilities_api",
        description: "Enable WordPress Abilities API tools (WP 7.0+)",
        defaultValue: true,
        category: "wordpress",
        experimental: true,
      },
      {
        name: "wordpress_ai_client",
        description: "Enable WP AI Client for content generation",
        defaultValue: false,
        category: "wordpress",
        experimental: true,
      },
      {
        name: "wordpress_connectors_api",
        description: "Enable Connectors API for AI provider management",
        defaultValue: false,
        category: "wordpress",
        experimental: true,
      },
      {
        name: "wordpress_block_bindings",
        description: "Enable Block Bindings API tools",
        defaultValue: true,
        category: "wordpress",
      },
      {
        name: "wordpress_notes_collaboration",
        description: "Enable block-level notes/collaboration tools",
        defaultValue: false,
        category: "wordpress",
        experimental: true,
      },
      {
        name: "wordpress_responsive_styles",
        description: "Enable per-device responsive styling tools",
        defaultValue: false,
        category: "wordpress",
        experimental: true,
      },
      {
        name: "wordpress_client_media_processing",
        description: "Enable client-side media processing (HEIC/AVIF/UltraHDR)",
        defaultValue: false,
        category: "wordpress",
        experimental: true,
      },

      // WooCommerce flags
      {
        name: "woocommerce_hpos_tools",
        description: "Enable HPOS management tools",
        defaultValue: true,
        category: "woocommerce",
      },
      {
        name: "woocommerce_mcp_beta",
        description: "Enable native WooCommerce MCP beta integration",
        defaultValue: false,
        category: "woocommerce",
        experimental: true,
      },
      {
        name: "woocommerce_block_checkout",
        description: "Enable block-based checkout management tools",
        defaultValue: true,
        category: "woocommerce",
      },
      {
        name: "woocommerce_cogs",
        description: "Enable Cost of Goods Sold tracking tools",
        defaultValue: false,
        category: "woocommerce",
      },
      {
        name: "woocommerce_multi_package_shipping",
        description: "Enable multi-package shipping tools",
        defaultValue: false,
        category: "woocommerce",
      },

      // Ghost flags
      {
        name: "ghost_activitypub",
        description: "Enable ActivityPub/federation tools",
        defaultValue: false,
        category: "ghost",
        experimental: true,
      },
      {
        name: "ghost_analytics",
        description: "Enable built-in analytics tools",
        defaultValue: true,
        category: "ghost",
      },
      {
        name: "ghost_multi_newsletter",
        description: "Enable multi-newsletter management tools",
        defaultValue: true,
        category: "ghost",
      },
      {
        name: "ghost_tiers_offers",
        description: "Enable membership tiers/offers tools",
        defaultValue: true,
        category: "ghost",
      },

      // Shopify flags
      {
        name: "shopify_next_gen_events",
        description: "Enable Next Gen Events (GraphQL subscriptions)",
        defaultValue: false,
        category: "shopify",
        experimental: true,
      },
      {
        name: "shopify_rollouts",
        description: "Enable Rollouts API for progressive feature deployment",
        defaultValue: false,
        category: "shopify",
        experimental: true,
      },
      {
        name: "shopify_functions",
        description: "Enable Shopify Functions tools (replacing Scripts)",
        defaultValue: true,
        category: "shopify",
      },
      {
        name: "shopify_metafields_advanced",
        description: "Enable advanced metafield filtering tools",
        defaultValue: true,
        category: "shopify",
      },
      {
        name: "shopify_markets",
        description: "Enable Markets API tools for multi-market config",
        defaultValue: true,
        category: "shopify",
      },

      // Webflow flags
      {
        name: "webflow_reference_fields",
        description: "Enable Reference/MultiReference field tools",
        defaultValue: true,
        category: "webflow",
      },
      {
        name: "webflow_option_fields",
        description: "Enable Option (enum) field tools",
        defaultValue: true,
        category: "webflow",
      },
      {
        name: "webflow_comments_api",
        description: "Enable Comments API tools",
        defaultValue: false,
        category: "webflow",
      },
      {
        name: "webflow_analyze_api",
        description: "Enable Analyze API (scroll depth, page flow)",
        defaultValue: false,
        category: "webflow",
        experimental: true,
      },
      {
        name: "webflow_optimize_api",
        description: "Enable Optimize API (A/B test results)",
        defaultValue: false,
        category: "webflow",
        experimental: true,
      },
      {
        name: "webflow_eu_hosting",
        description: "Enable EU Hosting dual-region support",
        defaultValue: false,
        category: "webflow",
      },

      // Payload flags
      {
        name: "payload_jobs_queue",
        description: "Enable Jobs Queue tools",
        defaultValue: false,
        category: "payload",
        experimental: true,
      },
      {
        name: "payload_join_field",
        description: "Enable Join field (reverse relationships)",
        defaultValue: true,
        category: "payload",
      },
      {
        name: "payload_virtual_fields",
        description: "Enable Virtual fields tools",
        defaultValue: false,
        category: "payload",
      },
      {
        name: "payload_bulk_uploads",
        description: "Enable bulk upload tools",
        defaultValue: true,
        category: "payload",
      },
      {
        name: "payload_document_locking",
        description: "Enable document locking tools",
        defaultValue: false,
        category: "payload",
      },
      {
        name: "payload_mcp_plugin",
        description: "Enable native Payload MCP plugin integration",
        defaultValue: false,
        category: "payload",
        experimental: true,
      },

      // Wix flags
      {
        name: "wix_wql_migration",
        description: "Enable WQL (Wix Query Language) - required for new API",
        defaultValue: true,
        category: "wix",
      },
      {
        name: "wix_cart_v2",
        description: "Enable Cart V2 unified cart/checkout tools",
        defaultValue: true,
        category: "wix",
      },
      {
        name: "wix_bulk_async",
        description: "Enable Data Items V2 async bulk operations",
        defaultValue: true,
        category: "wix",
      },
      {
        name: "wix_new_business_apis",
        description: "Enable new business solution APIs (Bookings, Programs, Subscriptions, etc.)",
        defaultValue: false,
        category: "wix",
        experimental: true,
      },
      {
        name: "wix_catalog_v3",
        description: "Enable Catalog V3 tools",
        defaultValue: false,
        category: "wix",
        experimental: true,
      },

      // Framer flags
      {
        name: "framer_server_api",
        description: "Enable Framer Server API (WebSocket) - primary integration",
        defaultValue: true,
        category: "framer",
      },
      {
        name: "framer_publishing_api",
        description: "Enable Publishing/Deployment API tools",
        defaultValue: true,
        category: "framer",
      },
      {
        name: "framer_branching_api",
        description: "Enable Branching API tools",
        defaultValue: true,
        category: "framer",
      },
      {
        name: "framer_array_fields",
        description: "Enable CMS Array/List field tools (v5.0+)",
        defaultValue: true,
        category: "framer",
      },
      {
        name: "framer_gallery_fields",
        description: "Enable Gallery field tools",
        defaultValue: true,
        category: "framer",
      },
      {
        name: "framer_code_components",
        description: "Enable Code Components/Overrides tools",
        defaultValue: false,
        category: "framer",
        experimental: true,
      },
      {
        name: "framer_change_tracking",
        description: "Enable Change Tracking tools",
        defaultValue: false,
        category: "framer",
        experimental: true,
      },
      {
        name: "framer_localization_groups",
        description: "Enable Localization Groups tools (v5.2+)",
        defaultValue: false,
        category: "framer",
      },

      // Contentful flags
      {
        name: "contentful_locale_publishing",
        description: "Enable Locale-based Publishing tools",
        defaultValue: false,
        category: "contentful",
        experimental: true,
      },
      {
        name: "contentful_timeline_releases",
        description: "Enable Timeline/Releases (scheduled content) tools",
        defaultValue: false,
        category: "contentful",
        experimental: true,
      },
      {
        name: "contentful_cross_space",
        description: "Enable Cross-space Reference tools",
        defaultValue: false,
        category: "contentful",
        experimental: true,
      },
      {
        name: "contentful_rate_limit_headers",
        description: "Enable rate limit header reading for smart backoff",
        defaultValue: true,
        category: "contentful",
      },
      {
        name: "contentful_environments",
        description: "Enable Environment management tools",
        defaultValue: true,
        category: "contentful",
      },

      // Yoast flags
      {
        name: "yoast_abilities_api",
        description: "Enable Yoast Abilities API tools for agentic SEO",
        defaultValue: true,
        category: "yoast",
        experimental: true,
      },
      {
        name: "yoast_schema_map",
        description: "Enable Schema Map tools",
        defaultValue: true,
        category: "yoast",
      },
      {
        name: "yoast_ai_content_planner",
        description: "Enable AI Content Planner tools (Premium)",
        defaultValue: false,
        category: "yoast",
        experimental: true,
      },
      {
        name: "yoast_bulk_editor",
        description: "Enable Bulk Editor redesign tools",
        defaultValue: true,
        category: "yoast",
      },
      {
        name: "yoast_image_alt_assessments",
        description: "Enable Image Alt Text Assessment tools",
        defaultValue: false,
        category: "yoast",
        experimental: true,
      },

      // Strapi flags
      {
        name: "strapi_document_service",
        description: "Enable Document Service API tools (v5)",
        defaultValue: true,
        category: "strapi",
      },
      {
        name: "strapi_graphql_connections",
        description: "Enable GraphQL Relay-style connection tools",
        defaultValue: true,
        category: "strapi",
      },
      {
        name: "strapi_i18n_core",
        description: "Enable native i18n tools (v5 core)",
        defaultValue: true,
        category: "strapi",
      },
      {
        name: "strapi_content_versioning",
        description: "Enable content versioning/history tools",
        defaultValue: false,
        category: "strapi",
        experimental: true,
      },
      {
        name: "strapi_preview_api",
        description: "Enable Frontend Preview API tools",
        defaultValue: false,
        category: "strapi",
        experimental: true,
      },
      {
        name: "strapi_plugin_sdk",
        description: "Enable Plugin SDK tools",
        defaultValue: false,
        category: "strapi",
        experimental: true,
      },
      {
        name: "strapi_admin_panel_api",
        description: "Enable Admin Panel API tools",
        defaultValue: false,
        category: "strapi",
        experimental: true,
      },

      // Sanity flags
      {
        name: "sanity_singletons",
        description: "Enable Singletons API tools (v6.24+)",
        defaultValue: true,
        category: "sanity",
      },
      {
        name: "sanity_live_content_api",
        description: "Enable Live Content API (real-time) tools",
        defaultValue: false,
        category: "sanity",
        experimental: true,
      },
      {
        name: "sanity_visual_editing",
        description: "Enable Visual Editing/Presentation tools",
        defaultValue: false,
        category: "sanity",
        experimental: true,
      },
      {
        name: "sanity_connect",
        description: "Enable Sanity Connect (Shopify/SFCC sync) tools",
        defaultValue: false,
        category: "sanity",
        experimental: true,
      },
      {
        name: "sanity_create",
        description: "Enable Sanity Create (AI writing) tools",
        defaultValue: false,
        category: "sanity",
        experimental: true,
      },
      {
        name: "sanity_knowledge_bases",
        description: "Enable Knowledge Bases (MCP) tools",
        defaultValue: false,
        category: "sanity",
        experimental: true,
      },
      {
        name: "sanity_workflows",
        description: "Enable Workflows (AI automation) tools",
        defaultValue: false,
        category: "sanity",
        experimental: true,
      },
      {
        name: "sanity_mcp_server",
        description: "Enable native Sanity MCP Server integration",
        defaultValue: false,
        category: "sanity",
        experimental: true,
      },

      // General/Platform flags
      {
        name: "enable_experimental",
        description: "Global toggle for all experimental features",
        defaultValue: false,
        category: "general",
      },
      {
        name: "enable_beta_apis",
        description: "Global toggle for beta API integrations",
        defaultValue: false,
        category: "general",
      },
    ];

    for (const flag of builtInFlags) {
      this.register(flag);
    }
  }

  private evaluateFlag(name: string, flag: FeatureFlagConfig): FeatureFlagState {
    // Priority: env var > config > default
    const envVar = flag.envVar ?? `${this.platform}_${flag.name.toUpperCase()}`;
    const envValue = process.env[envVar];

    let enabled: boolean;
    let source: "env" | "config" | "default" = "default";

    if (envValue !== undefined) {
      enabled = envValue === "true" || envValue === "1";
      source = "env";
    } else if (this.config[name] !== undefined) {
      enabled = this.config[name];
      source = "config";
    } else {
      enabled = flag.defaultValue;
      source = "default";
    }

    // Check experimental gate
    if (flag.experimental && !this.isEnabled("enable_experimental")) {
      enabled = false;
      source = "default"; // overridden by gate
    }

    // Check beta gate
    if (flag.category === "beta" && !this.isEnabled("enable_beta_apis")) {
      enabled = false;
      source = "default";
    }

    // Check dependencies
    if (enabled && flag.dependsOn) {
      const depsMet = flag.dependsOn.every(dep => {
        const depFlag = this.flags.get(dep);
        return depFlag ? this.evaluateFlag(dep, depFlag).enabled : false;
      });
      if (!depsMet) {
        enabled = false;
        source = "default";
      }
    }

    return {
      name,
      enabled,
      source,
      config: flag,
    };
  }

  private validateDependencies(): void {
    for (const [name, flag] of this.flags) {
      if (flag.dependsOn) {
        for (const dep of flag.dependsOn) {
          if (!this.flags.has(dep)) {
            this.logger.warn(`Feature flag ${name} depends on unknown flag: ${dep}`);
          }
        }
      }
    }
  }
}

/**
 * Create a feature flags instance with common defaults.
 */
export function createFeatureFlags(options: FeatureFlagsOptions = {}): FeatureFlags {
  return new FeatureFlags(options);
}

/**
 * Decorator for conditional tool registration based on feature flags.
 */
export function withFeatureFlag(
  flags: FeatureFlags,
  flagName: string,
  toolRegistration: () => void
): void {
  if (flags.isEnabled(flagName)) {
    toolRegistration();
  }
}

/**
 * Higher-order function for conditional tool registration.
 */
export function ifFeatureEnabled<T extends (...args: unknown[]) => void>(
  flags: FeatureFlags,
  flagName: string,
  fn: T
): T {
  return ((...args: unknown[]) => {
    if (flags.isEnabled(flagName)) {
      return fn(...args);
    }
  }) as T;
}