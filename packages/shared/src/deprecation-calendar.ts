/**
 * Deprecation calendar for tracking platform API sunset dates and breaking changes.
 * Provides automated alerts at configurable intervals before deadlines.
 */

import type { Logger } from "./logger.js";
import { createLogger } from "./logger.js";

export interface DeprecationEntry {
  /** Unique identifier */
  id: string;
  /** Platform name */
  platform: string;
  /** Human-readable title */
  title: string;
  /** Detailed description */
  description: string;
  /** Deprecation announcement date */
  announcedDate: string;
  /** Sunset/removal date (when it stops working) */
  sunsetDate: string;
  /** Severity level */
  severity: "info" | "warning" | "critical";
  /** Affected tools/operations */
  affectedTools: string[];
  /** Migration guide URL */
  migrationGuide?: string;
  /** Alternative/new API */
  replacement?: string;
  /** Tags for filtering */
  tags: string[];
  /** Whether alert has been sent */
  alertSent?: Record<string, boolean>;
}

export interface DeprecationAlert {
  entry: DeprecationEntry;
  daysUntilSunset: number;
  alertLevel: "90d" | "30d" | "7d" | "1d" | "overdue";
  message: string;
}

export interface DeprecationCalendarConfig {
  /** Platform prefix for alerts */
  platform?: string;
  /** Alert intervals (days before sunset) */
  alertIntervals?: number[];
  /** Custom entries to add */
  customEntries?: DeprecationEntry[];
  /** Logger instance */
  logger?: Logger;
}

/**
 * Deprecation calendar manager for tracking and alerting on API sunsets.
 */
export class DeprecationCalendar {
  private readonly entries = new Map<string, DeprecationEntry>();
  private readonly logger: Logger;
  private readonly alertIntervals: number[];
  private readonly platform: string;

  constructor(config: DeprecationCalendarConfig = {}) {
    this.platform = config.platform?.toUpperCase() ?? "CMSMCP";
    this.logger = config.logger ?? createLogger(`deprecation-calendar:${this.platform.toLowerCase()}`);
    this.alertIntervals = config.alertIntervals ?? [90, 30, 7, 1, 0];

    // Register built-in deprecations
    this.registerBuiltInDeprecations();

    // Register custom entries
    if (config.customEntries) {
      for (const entry of config.customEntries) {
        this.register(entry);
      }
    }
  }

  /**
   * Register a deprecation entry.
   */
  register(entry: DeprecationEntry): void {
    if (this.entries.has(entry.id)) {
      this.logger.warn(`Deprecation entry already registered: ${entry.id}`);
      return;
    }
    this.entries.set(entry.id, {
      ...entry,
      alertSent: entry.alertSent ?? {},
    });
  }

  /**
   * Register multiple deprecation entries.
   */
  registerAll(entries: DeprecationEntry[]): void {
    for (const entry of entries) {
      this.register(entry);
    }
  }

  /**
   * Get all deprecation entries.
   */
  getAll(): DeprecationEntry[] {
    return Array.from(this.entries.values());
  }

  /**
   * Get entries for a specific platform.
   */
  getByPlatform(platform: string): DeprecationEntry[] {
    return Array.from(this.entries.values()).filter(e => e.platform.toLowerCase() === platform.toLowerCase());
  }

  /**
   * Get entries by severity.
   */
  getBySeverity(severity: "info" | "warning" | "critical"): DeprecationEntry[] {
    return Array.from(this.entries.values()).filter(e => e.severity === severity);
  }

  /**
   * Get entries that are overdue (past sunset date).
   */
  getOverdue(): DeprecationEntry[] {
    const now = new Date();
    return Array.from(this.entries.values()).filter(e => new Date(e.sunsetDate) < now);
  }

  /**
   * Get entries sunsetting within the specified days.
   */
  getUpcoming(days: number): DeprecationEntry[] {
    const now = new Date();
    const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    return Array.from(this.entries.values()).filter(e => {
      const sunset = new Date(e.sunsetDate);
      return sunset >= now && sunset <= future;
    });
  }

  /**
   * Check and generate alerts for all entries.
   * Returns alerts that should be sent now.
   */
  checkAlerts(): DeprecationAlert[] {
    const now = new Date();
    const alerts: DeprecationAlert[] = [];

    for (const entry of this.entries.values()) {
      const sunsetDate = new Date(entry.sunsetDate);
      const diffTime = sunsetDate.getTime() - now.getTime();
      const daysUntilSunset = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      for (const interval of this.alertIntervals) {
        const alertKey = `${interval}d`;
        const alreadySent = entry.alertSent?.[alertKey];

        if (!alreadySent && daysUntilSunset <= interval && daysUntilSunset >= 0) {
          alerts.push({
            entry,
            daysUntilSunset,
            alertLevel: interval === 0 ? "overdue" : `${interval}d` as "90d" | "30d" | "7d" | "1d",
            message: this.generateAlertMessage(entry, daysUntilSunset),
          });
        } else if (!alreadySent && daysUntilSunset < 0) {
          alerts.push({
            entry,
            daysUntilSunset,
            alertLevel: "overdue",
            message: this.generateAlertMessage(entry, daysUntilSunset),
          });
        }
      }
    }

    return alerts;
  }

  /**
   * Mark an alert as sent for an entry.
   */
  markAlertSent(entryId: string, interval: number): boolean {
    const entry = this.entries.get(entryId);
    if (!entry) return false;

    entry.alertSent = entry.alertSent ?? {};
    entry.alertSent[`${interval}d`] = true;
    return true;
  }

  /**
   * Get summary for reporting.
   */
  getSummary(): {
    total: number;
    byPlatform: Record<string, number>;
    bySeverity: Record<string, number>;
    overdue: number;
    upcoming30d: number;
    upcoming90d: number;
  } {
    const all = this.getAll();
    const now = new Date();
    const in30d = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const in90d = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    const byPlatform: Record<string, number> = {};
    const bySeverity: Record<string, number> = {};

    for (const entry of all) {
      byPlatform[entry.platform] = (byPlatform[entry.platform] ?? 0) + 1;
      bySeverity[entry.severity] = (bySeverity[entry.severity] ?? 0) + 1;
    }

    return {
      total: all.length,
      byPlatform,
      bySeverity,
      overdue: all.filter(e => new Date(e.sunsetDate) < now).length,
      upcoming30d: all.filter(e => {
        const d = new Date(e.sunsetDate);
        return d >= now && d <= in30d;
      }).length,
      upcoming90d: all.filter(e => {
        const d = new Date(e.sunsetDate);
        return d >= now && d <= in90d;
      }).length,
    };
  }

  private generateAlertMessage(entry: DeprecationEntry, daysUntilSunset: number): string {
    if (daysUntilSunset < 0) {
      return `⚠️ OVERDUE: ${entry.platform} - ${entry.title} was sunset on ${entry.sunsetDate} (${Math.abs(daysUntilSunset)} days ago). Affected tools: ${entry.affectedTools.join(", ")}`;
    }
    if (daysUntilSunset === 0) {
      return `🔴 TODAY: ${entry.platform} - ${entry.title} sunsets today! Affected tools: ${entry.affectedTools.join(", ")}`;
    }
    return `🟡 ${daysUntilSunset} DAYS: ${entry.platform} - ${entry.title} sunsets on ${entry.sunsetDate}. Affected tools: ${entry.affectedTools.join(", ")}`;
  }

  private registerBuiltInDeprecations(): void {
    const builtIn: DeprecationEntry[] = [
      // Wix
      {
        id: "wix-cart-v1-sunset",
        platform: "wix",
        title: "Cart V1 & Checkout V1 API Sunset",
        description: "Cart V1 and Checkout V1 APIs deprecated in favor of unified Cart V2 API",
        announcedDate: "2025-08-01",
        sunsetDate: "2027-02-01",
        severity: "critical",
        affectedTools: ["wix_manage_cart", "wix_manage_checkout", "wix_create_order"],
        migrationGuide: "https://dev.wix.com/docs/rest/articles/getting-started/cart-v2-migration",
        replacement: "Cart V2 unified API (wix_manage_cart_v2)",
        tags: ["cart", "checkout", "ecommerce", "v2-migration"],
      },
      {
        id: "wix-sdk-query-builder",
        platform: "wix",
        title: "SDK Query Builder → WQL Migration",
        description: "Wix JavaScript SDK query builder methods deprecated in favor of Wix Query Language (WQL)",
        announcedDate: "2025-01-01",
        sunsetDate: "2027-01-01",
        severity: "critical",
        affectedTools: ["wix_query_*", "wix_list_*", "wix_query_data_items"],
        migrationGuide: "https://dev.wix.com/docs/sdk/articles/work-with-the-sdk/migrate-from-sdk-query-builders-to-wix-api-query-language",
        replacement: "WQL (Wix Query Language)",
        tags: ["sdk", "query", "wql", "migration"],
      },
      {
        id: "wix-catalog-v1",
        platform: "wix",
        title: "Stores Catalog V1 Deprecation",
        description: "Stores Catalog V1 deprecated in favor of Catalog V3 (mutually exclusive with V1)",
        announcedDate: "2025-10-01",
        sunsetDate: "2027-10-01",
        severity: "warning",
        affectedTools: ["wix_list_products_v1", "wix_get_product_v1"],
        migrationGuide: "https://dev.wix.com/docs/rest/articles/ecommerce/catalog-v3-migration",
        replacement: "Catalog V3 API",
        tags: ["catalog", "stores", "v3"],
      },

      // Framer
      {
        id: "framer-plugin-api-v3-to-v5",
        platform: "framer",
        title: "Plugin API v3 → v5 Breaking Changes",
        description: "Plugin API v5.0 introduces breaking CMS Array/List field types, typed fieldData required",
        announcedDate: "2026-09-08",
        sunsetDate: "2027-09-08",
        severity: "critical",
        affectedTools: ["framer_create_collection_field", "framer_create_collection_item", "framer_update_collection_item"],
        migrationGuide: "https://www.framer.com/developers/changelog#v5-0-0",
        replacement: "Typed fieldData with stable IDs for array fields",
        tags: ["plugin-api", "cms", "array-fields", "v5"],
      },
      {
        id: "framer-readonly-field",
        platform: "framer",
        title: "Collection.readonly → managedBy Migration",
        description: "Collection.readonly property deprecated in favor of managedBy + Permissions API",
        announcedDate: "2025-07-15",
        sunsetDate: "2026-07-15",
        severity: "warning",
        affectedTools: ["framer_create_collection", "framer_get_collection"],
        migrationGuide: "https://www.framer.com/developers/changelog#v3-4-0",
        replacement: "managedBy property + Permissions API",
        tags: ["collections", "permissions", "v3"],
      },

      // Contentful
      {
        id: "contentful-http-cda",
        platform: "contentful",
        title: "CDA HTTP Endpoint Sunset",
        description: "Content Delivery API HTTP endpoints deprecated, HTTPS only",
        announcedDate: "2026-01-01",
        sunsetDate: "2026-12-31",
        severity: "critical",
        affectedTools: ["contentful_query_entries", "contentful_get_entry", "contentful_list_assets"],
        migrationGuide: "https://www.contentful.com/developers/api-changes/",
        replacement: "HTTPS endpoints (https://cdn.contentful.com)",
        tags: ["cda", "https", "security"],
      },
      {
        id: "contentful-compose-app",
        platform: "contentful",
        title: "Compose App Retired",
        description: "Compose app retired, migrated to Live Preview + Studio Experiences",
        announcedDate: "2024-10-21",
        sunsetDate: "2025-12-31",
        severity: "warning",
        affectedTools: ["contentful_compose_*"],
        migrationGuide: "https://www.contentful.com/developers/changelog/compose-app-is-being-retired-and-next-steps-for-our-customers/",
        replacement: "Live Preview + Studio Experiences",
        tags: ["compose", "studio", "preview"],
      },
      {
        id: "contentful-pcre-regex",
        platform: "contentful",
        title: "PCRE Regex → RE2 Engine",
        description: "CMA validation regex enforcement switched to RE2 engine (stricter)",
        announcedDate: "2025-04-21",
        sunsetDate: "2025-04-21",
        severity: "critical",
        affectedTools: ["contentful_create_content_type", "contentful_update_content_type"],
        migrationGuide: "https://www.contentful.com/developers/api-changes/",
        replacement: "RE2-compatible regex patterns",
        tags: ["cma", "validation", "regex", "re2"],
      },

      // Yoast
      {
        id: "yoast-sitemap-xsl-hooks",
        platform: "yoast",
        title: "Sitemap XSL Hooks Deprecated",
        description: "Custom sitemap XSL hooks (WPSEO_Sitemaps::register_xsl(), wpseo_xsl_ action) deprecated in v29.0",
        announcedDate: "2026-12-02",
        sunsetDate: "2027-12-02",
        severity: "warning",
        affectedTools: ["yoast_sitemap_custom_xsl"],
        migrationGuide: "https://developer.yoast.com/changelog/yoast-seo/29.0/",
        replacement: "Styled XML sitemaps with CSS",
        tags: ["sitemap", "xsl", "v29"],
      },
      {
        id: "yoast-php-72-73",
        platform: "yoast",
        title: "PHP 7.2/7.3 Support Dropped",
        description: "Minimum PHP version raised to 7.4+ in v25.0",
        announcedDate: "2025-04-29",
        sunsetDate: "2025-04-29",
        severity: "critical",
        affectedTools: ["all"],
        migrationGuide: "https://developer.yoast.com/changelog/yoast-seo/25.0/",
        replacement: "PHP 7.4+",
        tags: ["php", "requirements", "v25"],
      },

      // Strapi
      {
        id: "strapi-v4-lts-end",
        platform: "strapi",
        title: "Strapi v4 LTS Ended",
        description: "Strapi v4 LTS ended April 2026, security fixes only. Migration to v5 required.",
        announcedDate: "2024-01-01",
        sunsetDate: "2026-04-01",
        severity: "critical",
        affectedTools: ["all"],
        migrationGuide: "https://docs.strapi.io/cms/migration/v4-to-v5",
        replacement: "Strapi v5 (Document Service API, flattened REST, GraphQL Relay)",
        tags: ["v4", "v5", "migration", "lts"],
      },
      {
        id: "strapi-entity-service",
        platform: "strapi",
        title: "Entity Service API → Document Service API",
        description: "Entity Service API deprecated in favor of Document Service API in v5",
        announcedDate: "2024-06-01",
        sunsetDate: "2026-04-01",
        severity: "critical",
        affectedTools: ["strapi_find_many", "strapi_create", "strapi_update", "strapi_delete"],
        migrationGuide: "https://docs.strapi.io/cms/migration/v4-to-v5/breaking-changes/entity-service-deprecated",
        replacement: "Document Service API (findMany, findFirst, publish, unpublish, discardDraft)",
        tags: ["entity-service", "document-service", "v5"],
      },
      {
        id: "strapi-graphql-v3-to-v4",
        platform: "strapi",
        title: "GraphQL Apollo Server v3 → v4",
        description: "GraphQL upgraded to Apollo Server v4 with Relay-style connections",
        announcedDate: "2024-06-01",
        sunsetDate: "2026-04-01",
        severity: "critical",
        affectedTools: ["strapi_graphql_*"],
        migrationGuide: "https://docs.strapi.io/cms/migration/v4-to-v5/breaking-changes/upgrade-to-apollov4",
        replacement: "Relay-style *_connection queries",
        tags: ["graphql", "apollo", "relay", "v5"],
      },
      {
        id: "strapi-i18n-plugin",
        platform: "strapi",
        title: "@strapi/plugin-i18n → Core i18n",
        description: "i18n plugin deprecated, internationalization moved to core in v5",
        announcedDate: "2024-06-01",
        sunsetDate: "2026-04-01",
        severity: "warning",
        affectedTools: ["strapi_i18n_*"],
        migrationGuide: "https://docs.strapi.io/cms/migration/v4-to-v5/breaking-changes/i18n-content-manager-locale",
        replacement: "Core i18n (simplified locale param)",
        tags: ["i18n", "localization", "core", "v5"],
      },

      // Sanity
      {
        id: "sanity-studio-v6-to-v7",
        platform: "sanity",
        title: "Studio v6 → v7 Breaking Changes",
        description: "Studio v7 requires Node 22.21+, React 19.3+, 112 exports removed, 775 moved to internal",
        announcedDate: "2026-12-08",
        sunsetDate: "2027-12-08",
        severity: "critical",
        affectedTools: ["all"],
        migrationGuide: "https://www.sanity.io/docs/help/v6-to-v7-api-changes",
        replacement: "defineConfig/definePlugin, structureTool, React 19, Node 22",
        tags: ["studio", "v7", "react19", "node22"],
      },
      {
        id: "sanity-realtime-listeners",
        platform: "sanity",
        title: "Real-time Listeners → Live Content API",
        description: "Legacy real-time listeners deprecated in favor of Live Content API (CDN-pushed, eliminates 2s polling)",
        announcedDate: "2024-03-01",
        sunsetDate: "2026-12-31",
        severity: "warning",
        affectedTools: ["sanity_listen_*"],
        migrationGuide: "https://www.sanity.io/docs/content-lake/realtime-updates",
        replacement: "Live Content API with @sanity/react-loader, @sanity/svelte-loader",
        tags: ["realtime", "live-content", "cdn"],
      },
      {
        id: "sanity-legacy-scheduled-publishing",
        platform: "sanity",
        title: "Legacy Scheduled Publishing Removed",
        description: "Legacy scheduled publishing removed in v7, use @sanity/scheduled-publishing 2.0+ plugin",
        announcedDate: "2026-12-08",
        sunsetDate: "2026-12-08",
        severity: "critical",
        affectedTools: ["sanity_schedule_publish_legacy"],
        migrationGuide: "https://www.sanity.io/docs/help/v6-to-v7-api-changes",
        replacement: "@sanity/scheduled-publishing 2.0+ plugin",
        tags: ["scheduled-publishing", "plugin", "v7"],
      },
      {
        id: "sanity-desk-tool",
        platform: "sanity",
        title: "Desk Tool → structureTool",
        description: "Desk tool (deskTool) removed in v7, use structureTool from sanity/structure",
        announcedDate: "2026-12-08",
        sunsetDate: "2026-12-08",
        severity: "critical",
        affectedTools: ["sanity_desk_*"],
        migrationGuide: "https://www.sanity.io/docs/help/v6-to-v7-api-changes",
        replacement: "structureTool from sanity/structure",
        tags: ["desk", "structure", "v7"],
      },
      {
        id: "sanity-classic-vision",
        platform: "sanity",
        title: "Classic Vision Plugin Removed",
        description: "Classic Vision plugin removed in v7, redesigned Vision only",
        announcedDate: "2026-12-08",
        sunsetDate: "2026-12-08",
        severity: "warning",
        affectedTools: ["sanity_vision_classic"],
        migrationGuide: "https://www.sanity.io/docs/help/v6-to-v7-api-changes",
        replacement: "Redesigned Vision (no legacy option)",
        tags: ["vision", "studio", "v7"],
      },

      // Shopify
      {
        id: "shopify-rest-checkout-api",
        platform: "shopify",
        title: "REST Checkout API Shutdown",
        description: "Checkout REST API shutdown April 1, 2025, migrate to Storefront Cart API",
        announcedDate: "2024-10-01",
        sunsetDate: "2025-04-01",
        severity: "critical",
        affectedTools: ["shopify_checkout_*"],
        migrationGuide: "https://shopify.dev/changelog/checkout-apis-will-be-shut-down-april-1-2025",
        replacement: "Storefront Cart API",
        tags: ["checkout", "rest", "cart-api", "2025-04"],
      },
      {
        id: "shopify-scripts",
        platform: "shopify",
        title: "Shopify Scripts Sunset",
        description: "Shopify Scripts deprecated June 30, 2026, migrate to Shopify Functions",
        announcedDate: "2024-06-01",
        sunsetDate: "2026-06-30",
        severity: "critical",
        affectedTools: ["shopify_scripts_*"],
        migrationGuide: "https://shopify.dev/changelog/shopify-scripts-will-be-deprecated-on-june-30-2026",
        replacement: "Shopify Functions (Discount, Shipping, Payment, Cart/Checkout Validation, Cart Transform)",
        tags: ["scripts", "functions", "2026-06"],
      },
      {
        id: "shopify-calculatedorder",
        platform: "shopify",
        title: "CalculatedOrder for Committed Edits Deprecated",
        description: "CalculatedOrder deprecated for committed edits, use Order and Order.agreements",
        announcedDate: "2025-04-01",
        sunsetDate: "2026-04-01",
        severity: "warning",
        affectedTools: ["shopify_calculated_order_*"],
        migrationGuide: "https://shopify.dev/changelog/deprecation-notice-calculatedorder-for-committed-order-edits",
        replacement: "Order and Order.agreements",
        tags: ["calculatedorder", "order-edits", "2025-04"],
      },
      {
        id: "shopify-inventory-item-variant",
        platform: "shopify",
        title: "InventoryItem.variant → InventoryItem.variants",
        description: "InventoryItem.variant field deprecated, use InventoryItem.variants connection",
        announcedDate: "2026-01-01",
        sunsetDate: "2027-01-01",
        severity: "warning",
        affectedTools: ["shopify_inventory_item_variant"],
        migrationGuide: "https://shopify.dev/changelog/inventory-item-variant-field-deprecation",
        replacement: "InventoryItem.variants connection",
        tags: ["inventory", "variants", "2026-01"],
      },
      {
        id: "shopify-product-variant-barcode",
        platform: "shopify",
        title: "ProductVariant.barcode → barcodes connection",
        description: "ProductVariant.barcode deprecated, use barcodes connection (up to 20 typed barcodes)",
        announcedDate: "2026-10-01",
        sunsetDate: "2027-10-01",
        severity: "warning",
        affectedTools: ["shopify_product_variant_barcode"],
        migrationGuide: "https://shopify.dev/changelog/product-variant-barcode-is-being-replaced-by-barcodes",
        replacement: "ProductVariant.barcodes connection",
        tags: ["barcode", "product-variant", "2026-10"],
      },
      {
        id: "shopify-legacy-metafield-apis",
        platform: "shopify",
        title: "Legacy Metafield APIs",
        description: "visibleToStorefrontApi on metaobjects deprecated, use StandardMetaobjectDefinitionTemplate.access",
        announcedDate: "2026-07-01",
        sunsetDate: "2027-07-01",
        severity: "warning",
        affectedTools: ["shopify_metaobject_*"],
        migrationGuide: "https://shopify.dev/changelog/metaobject-scopes-not-required-for-app-metaobjects",
        replacement: "StandardMetaobjectDefinitionTemplate.access",
        tags: ["metafields", "metaobjects", "2026-07"],
      },

      // WordPress
      {
        id: "wordpress-application-passwords-plugin",
        platform: "wordpress",
        title: "Application Passwords Plugin Closed",
        description: "Standalone Application Passwords plugin closed Dec 2025, core implementation only",
        announcedDate: "2025-12-04",
        sunsetDate: "2025-12-04",
        severity: "critical",
        affectedTools: ["wp_auth_application_passwords"],
        migrationGuide: "https://wordpress.org/plugins/application-passwords",
        replacement: "Core Application Passwords (WP 5.6+)",
        tags: ["auth", "application-passwords", "plugin"],
      },
      {
        id: "wordpress-php-74-minimum",
        platform: "wordpress",
        title: "PHP 7.4 Minimum (WP 7.0+)",
        description: "WordPress 7.0 requires PHP 7.4 minimum (recommended 8.3+)",
        announcedDate: "2026-05-20",
        sunsetDate: "2026-05-20",
        severity: "critical",
        affectedTools: ["all"],
        migrationGuide: "https://www.nandann.com/blog/wordpress-7-developer-guide",
        replacement: "PHP 7.4+ (8.3+ recommended)",
        tags: ["php", "requirements", "wp7"],
      },
      {
        id: "wordpress-classic-block-phaseout",
        platform: "wordpress",
        title: "Classic Block Phase-out",
        description: "Classic block phase-out deferred but planned for future release",
        announcedDate: "2026-08-19",
        sunsetDate: "2027-12-31",
        severity: "warning",
        affectedTools: ["wp_block_classic"],
        migrationGuide: "https://wppoland.com/en/wordpress-7-1-roadmap-2026",
        replacement: "Gutenberg blocks",
        tags: ["blocks", "classic", "gutenberg"],
      },

      // WooCommerce
      {
        id: "woocommerce-legacy-rest-api",
        platform: "woocommerce",
        title: "Legacy REST API (/wc-api/v3/) Removed",
        description: "Legacy REST API removed from core, available as separate plugin",
        announcedDate: "2024-01-01",
        sunsetDate: "2024-12-31",
        severity: "critical",
        affectedTools: ["woo_* (legacy endpoints)"],
        migrationGuide: "https://github.com/woocommerce/woocommerce/pull/40627",
        replacement: "REST API v3 (/wp-json/wc/v3/)",
        tags: ["legacy-api", "v3", "rest"],
      },
      {
        id: "woocommerce-classic-checkout",
        platform: "woocommerce",
        title: "Classic Checkout Maintenance-Only Mode",
        description: "Classic checkout ([woocommerce_checkout] shortcode) in maintenance-only mode since WC 10.0",
        announcedDate: "2025-01-01",
        sunsetDate: "2026-12-31",
        severity: "warning",
        affectedTools: ["woo_checkout_classic"],
        migrationGuide: "https://woosellservices.com/woocommerce-checkout-blocks-store-owner-guide",
        replacement: "Block-based Checkout (Cart/Checkout blocks)",
        tags: ["checkout", "blocks", "classic"],
      },
      {
        id: "woocommerce-hpos-sync-read",
        platform: "woocommerce",
        title: "HPOS Sync-on-Read Disabled",
        description: "Sync-on-read disabled by default in WC 10.7, plugins writing to wp_postmeta silently fail",
        announcedDate: "2026-04-14",
        sunsetDate: "2026-04-14",
        severity: "critical",
        affectedTools: ["woo_* (order operations)"],
        migrationGuide: "https://yoohooplugins.com/woocommerce-hpos-migration-developer-guide-2026",
        replacement: "HPOS APIs (wc_orders, wc_order_items, wc_order_meta tables)",
        tags: ["hpos", "orders", "sync", "10.7"],
      },
      {
        id: "woocommerce-legacy-meta-writes",
        platform: "woocommerce",
        title: "Legacy Meta Writes to wp_postmeta Fail",
        description: "Plugins writing to wp_postmeta for orders fail silently since WC 10.7 (sync-on-read disabled)",
        announcedDate: "2026-04-14",
        sunsetDate: "2026-04-14",
        severity: "critical",
        affectedTools: ["woo_* (order meta operations)"],
        migrationGuide: "https://yoohooplugins.com/woocommerce-hpos-migration-developer-guide-2026",
        replacement: "HPOS direct table operations",
        tags: ["hpos", "meta", "postmeta", "10.7"],
      },

      // Ghost
      {
        id: "ghost-5-eol",
        platform: "ghost",
        title: "Ghost 5.x EOL",
        description: "Ghost 5.x reached EOL January 31, 2026, no more security patches",
        announcedDate: "2022-05-23",
        sunsetDate: "2026-01-31",
        severity: "critical",
        affectedTools: ["all"],
        migrationGuide: "https://eol.wiki/ghost",
        replacement: "Ghost 6.x (Node 22+, Lexical editor, ActivityPub)",
        tags: ["5.x", "eol", "security", "6.x"],
      },
      {
        id: "ghost-session-endpoint",
        platform: "ghost",
        title: "Admin API /session/ Endpoint Removed",
        description: "/ghost/api/admin/session/ endpoint removed in 6.0, use /ghost/api/admin/users/me/",
        announcedDate: "2025-08-04",
        sunsetDate: "2025-08-04",
        severity: "critical",
        affectedTools: ["ghost_auth_session"],
        migrationGuide: "https://docs.ghost.org/changes",
        replacement: "/ghost/api/admin/users/me/",
        tags: ["auth", "session", "6.0"],
      },
      {
        id: "ghost-limit-all",
        platform: "ghost",
        title: "?limit=all Parameter Removed",
        description: "?limit=all parameter removed in 6.0, max 100 items per request, pagination mandatory",
        announcedDate: "2025-08-04",
        sunsetDate: "2025-08-04",
        severity: "critical",
        affectedTools: ["ghost_list_*"],
        migrationGuide: "https://docs.ghost.org/changes",
        replacement: "Pagination (max 100 items)",
        tags: ["pagination", "limit", "6.0"],
      },
      {
        id: "ghost-mobiledoc",
        platform: "ghost",
        title: "Mobiledoc Support Removed",
        description: "Mobiledoc deprecated in 5.0, Lexical JSON storage only",
        announcedDate: "2022-05-23",
        sunsetDate: "2022-05-23",
        severity: "critical",
        affectedTools: ["ghost_mobiledoc_*"],
        migrationGuide: "https://docs.ghost.org/changes",
        replacement: "Lexical JSON editor",
        tags: ["mobiledoc", "lexical", "5.0"],
      },
      {
        id: "ghost-node-22-requirement",
        platform: "ghost",
        title: "Node.js 22+ Required",
        description: "Ghost 6.0 requires Node.js 22+ (Node 24 from 6.63+)",
        announcedDate: "2025-08-04",
        sunsetDate: "2025-08-04",
        severity: "critical",
        affectedTools: ["all"],
        migrationGuide: "https://docs.ghost.org/faq/node-versions",
        replacement: "Node.js 22+ (24+ recommended)",
        tags: ["node", "requirements", "6.0"],
      },

      // Webflow
      {
        id: "webflow-data-api-v1",
        platform: "webflow",
        title: "Data API v1 Deprecation",
        description: "Data API v1 deprecated, migrate to Data API v2",
        announcedDate: "2024-01-01",
        sunsetDate: "2026-12-31",
        severity: "warning",
        affectedTools: ["webflow_* (v1 endpoints)"],
        migrationGuide: "https://developers.webflow.com/data/reference/rest-introduction",
        replacement: "Data API v2",
        tags: ["data-api", "v1", "v2"],
      },
      {
        id: "webflow-aeo-priority",
        platform: "webflow",
        title: "AEO Recommendations priority Field Removed",
        description: "priority field on AEO recommendations removed",
        announcedDate: "2026-01-01",
        sunsetDate: "2026-12-31",
        severity: "info",
        affectedTools: ["webflow_aeo_recommendations"],
        migrationGuide: "https://developers.webflow.com/home/changelog",
        replacement: "Updated AEO recommendation structure",
        tags: ["aeo", "recommendations"],
      },

      // Payload
      {
        id: "payload-v2-to-v3",
        platform: "payload",
        title: "Payload v2 → v3 Migration",
        description: "v3.0 breaking changes: Next.js App Router admin, ESM, bundlers removed, config overhaul",
        announcedDate: "2024-11-19",
        sunsetDate: "2026-11-19",
        severity: "critical",
        affectedTools: ["all"],
        migrationGuide: "https://payloadcms.com/docs/migration-guide/overview",
        replacement: "v3.x (Next.js native, PostgreSQL/Lexical stable)",
        tags: ["v2", "v3", "migration", "nextjs"],
      },
      {
        id: "payload-bundler-removal",
        platform: "payload",
        title: "Bundler Packages Removed",
        description: "@payloadcms/bundler-webpack and @payloadcms/bundler-vite deprecated, Next.js handles bundling",
        announcedDate: "2024-11-19",
        sunsetDate: "2024-11-19",
        severity: "critical",
        affectedTools: ["payload_bundler_*"],
        migrationGuide: "https://payloadcms.com/docs/migration-guide/overview",
        replacement: "Next.js native bundling",
        tags: ["bundler", "webpack", "vite", "nextjs"],
      },
      {
        id: "payload-admin-config-changes",
        platform: "payload",
        title: "Admin Config Properties Removed/Changed",
        description: "admin.bundler, admin.css/scss, admin.indexHTML, admin.favicon, admin.meta.ogImage, admin.logoutRoute/inactivityRoute all replaced",
        announcedDate: "2024-11-19",
        sunsetDate: "2024-11-19",
        severity: "critical",
        affectedTools: ["payload_admin_*"],
        migrationGuide: "https://payloadcms.com/docs/migration-guide/overview",
        replacement: "New admin config properties (admin.routes, admin.icons, admin.meta.openGraph.images)",
        tags: ["admin", "config", "v3"],
      },
    ];

    for (const entry of builtIn) {
      this.register(entry);
    }
  }
}

/**
 * Create a deprecation calendar instance.
 */
export function createDeprecationCalendar(config?: DeprecationCalendarConfig): DeprecationCalendar {
  return new DeprecationCalendar(config);
}