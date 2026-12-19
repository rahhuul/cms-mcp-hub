/**
 * @cmsmcp/ghost — MCP server for Ghost CMS
 *
 * Provides tools for managing Ghost:
 * - Content: Posts, Pages, Tags CRUD
 * - Members: Members, Tiers, Newsletters, Offers
 * - ActivityPub: Federation (follow, boost, reply)
 * - Analytics: Built-in analytics reports
 * - Multi-newsletter: Newsletter management, design, stats
 * - Tiers & Offers: Tier management, retention offers
 * - Member Segmentation: Labels, custom fields, location
 * - Custom Fields: Custom member fields
 * - Custom Routing: Collections
 * - Portal Customization: Branding, hero
 * - Retention Offers: Discount offers
 * - Stripe Checkout: Customization
 * - Member Location: Geographic info
 * - Comment Analytics: Comment engagement
 * - Custom Member Fields: Custom field values
 * - Newsletter Subscriptions: Subscribe/unsubscribe
 * - Authors: User management
 * - Custom Routing: Collections
 * - Comment Analytics: Engagement
 * - Newsletter Design: Layout, colors, fonts
 * - Stripe Checkout: Customization
 * - Member Location: Geographic info
 * - Newsletter Stats: Open/click rates
 * - Portal Config: Branding, hero
 * - Retention Offers: Discount management
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createLogger, requireEnv, optionalEnv } from "@cmsmcp/shared";
import { GhostClient } from "./api/client.js";
import { registerContentTools } from "./tools/content.js";
import { registerSystemTools } from "./tools/system.js";
import { registerActivityPubTools } from "./tools/activitypub.js";
import { registerAnalyticsTools } from "./tools/analytics.js";
import { registerNewsletterTools } from "./tools/newsletters.js";
import { registerTierOfferTools } from "./tools/tiers-offers.js";
import { registerMemberSegmentationTools } from "./tools/member-segmentation.js";
import { registerCustomFieldsTools } from "./tools/custom-fields.js";
import { registerCustomRoutingTools } from "./tools/custom-routing.js";
import { registerPortalTools } from "./tools/portal.js";
import { registerRetentionOfferTools } from "./tools/retention-offers.js";
import { registerStripeCheckoutTools } from "./tools/stripe-checkout.js";
import { registerMemberLocationTools } from "./tools/member-location.js";
import { registerCommentAnalyticsTools } from "./tools/comment-analytics.js";
import { registerCustomMemberFieldsTools } from "./tools/custom-member-fields.js";
import { registerNewsletterSubscriptionTools } from "./tools/newsletter-subscriptions.js";
import { registerAuthorTools } from "./tools/authors.js";
import { registerNewsletterDesignTools } from "./tools/newsletter-design.js";
import { registerNewsletterStatsTools } from "./tools/newsletter-stats.js";

const logger = createLogger("ghost");

async function main(): Promise<void> {
  const url = requireEnv("GHOST_URL");
  const adminApiKey = requireEnv("GHOST_ADMIN_API_KEY");
  const contentApiKey = optionalEnv("GHOST_CONTENT_API_KEY", "");

  const client = new GhostClient({
    url,
    adminApiKey,
    contentApiKey: contentApiKey || undefined,
  });

  await client.initialize();

  const server = new McpServer({
    name: "@cmsmcp/ghost",
    version: "1.0.0",
  });

  // Core content tools
  registerContentTools(server, client);
  registerSystemTools(server, client);

  // Ghost 6.x+ features
  registerActivityPubTools(server, client);
  registerAnalyticsTools(server, client);
  registerNewsletterTools(server, client);
  registerTierOfferTools(server, client);
  registerMemberSegmentationTools(server, client);
  registerCustomFieldsTools(server, client);
  registerCustomRoutingTools(server, client);
  registerPortalTools(server, client);
  registerRetentionOfferTools(server, client);
  registerStripeCheckoutTools(server, client);
  registerMemberLocationTools(server, client);
  registerCommentAnalyticsTools(server, client);
  registerCustomMemberFieldsTools(server, client);
  registerNewsletterSubscriptionTools(server, client);
  registerAuthorTools(server, client);
  registerNewsletterDesignTools(server, client);
  registerNewsletterStatsTools(server, client);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("Ghost MCP server running on stdio", {
    version: "1.0.0",
    features: [
      "activitypub",
      "analytics",
      "multi_newsletter",
      "tiers_offers",
      "member_segmentation",
      "custom_fields",
      "custom_routing",
      "portal",
      "retention_offers",
      "stripe_checkout",
      "member_location",
      "comment_analytics",
      "newsletter_subscriptions",
      "authors",
      "newsletter_design",
      "newsletter_stats",
    ],
  });
}

main().catch((error) => {
  logger.error("Fatal error", {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
