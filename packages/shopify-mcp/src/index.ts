/**
 * @cmsmcp/shopify — MCP server for Shopify
 *
 * Provides tools for managing Shopify via Admin REST API:
 * - Products: CRUD, variants, images
 * - Collections: Custom & Smart collections
 * - Customers: CRUD, addresses
 * - Orders: CRUD, cancellations, fulfillments
 * - Inventory: Levels, adjustments, locations
 * - Metafields, Webhooks, Shop info
 * - Generic: Raw API access
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createLogger, requireEnv } from "@cmsmcp/shared";
import { ShopifyClient } from "./api/client.js";
import { registerProductTools } from "./tools/products.js";
import { registerCollectionTools } from "./tools/collections.js";
import { registerCustomerTools } from "./tools/customers.js";
import { registerOrderTools } from "./tools/orders.js";
import { registerInventoryTools } from "./tools/inventory.js";
import { registerMetafieldTools } from "./tools/metafields.js";
import { registerWebhookTools } from "./tools/webhooks.js";
import { registerShopTools } from "./tools/shop.js";
import { registerGenericTools } from "./tools/generic.js";

const logger = createLogger("shopify");

async function main(): Promise<void> {
  const shopDomain = requireEnv("SHOPIFY_SHOP_DOMAIN");
  const accessToken = requireEnv("SHOPIFY_ACCESS_TOKEN");
  const apiVersion = process.env.SHOPIFY_API_VERSION || "2026-10";

  const client = new ShopifyClient({
    shopDomain,
    accessToken,
    apiVersion,
  });

  await client.connect();

  const server = new McpServer({
    name: "@cmsmcp/shopify",
    version: "1.0.0",
  });

  // Core resource tools
  registerProductTools(server, client);
  registerCollectionTools(server, client);
  registerCustomerTools(server, client);
  registerOrderTools(server, client);
  registerInventoryTools(server, client);

  // Supporting tools
  registerMetafieldTools(server, client);
  registerWebhookTools(server, client);
  registerShopTools(server, client);
  registerGenericTools(server, client);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("Shopify MCP server running on stdio", {
    version: "1.0.0",
    shopDomain,
    apiVersion,
    features: [
      "products",
      "variants",
      "images",
      "collections",
      "smart_collections",
      "customers",
      "addresses",
      "orders",
      "fulfillments",
      "inventory",
      "locations",
      "metafields",
      "webhooks",
      "shop",
      "generic_fetch",
    ],
  });
}

main().catch((error) => {
  logger.error("Fatal error", {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
