/**
 * @cmsmcp/webflow — MCP server for Webflow CMS
 *
 * Provides tools for managing Webflow via Data API v2:
 * - System: Sites, generic fetch
 * - Collections: CRUD, fields management
 * - Items: Staged & Live CRUD, publish/unpublish
 * - Locales: Multi-language support
 * - Assets: Media library management
 * - Forms: Form and submission management
 * - Webhooks: Real-time event notifications
 * - E-commerce: Products and orders
 * - Custom Code: Site-level custom code
 * - Branches: Git-like branching for sites
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createLogger, requireEnv } from "@cmsmcp/shared";
import { WebflowClient } from "./api/client.js";
import { registerSystemTools } from "./tools/system.js";
import { registerCollectionTools } from "./tools/collections.js";
import { registerItemTools } from "./tools/items.js";
import { registerLocaleTools } from "./tools/locales.js";
import { registerAssetTools } from "./tools/assets.js";
import { registerFormTools } from "./tools/forms.js";
import { registerWebhookTools } from "./tools/webhooks.js";
import { registerEcommerceTools } from "./tools/ecommerce.js";
import { registerCustomCodeTools } from "./tools/custom-code.js";
import { registerBranchTools } from "./tools/branches.js";

const logger = createLogger("webflow");

async function main(): Promise<void> {
  const apiToken = requireEnv("WEBFLOW_API_TOKEN");
  const baseUrl = process.env.WEBFLOW_BASE_URL || "https://api.webflow.com/v2";

  const client = new WebflowClient({
    apiToken,
    baseUrl,
  });

  await client.connect();

  const server = new McpServer({
    name: "@cmsmcp/webflow",
    version: "1.0.0",
  });

  // System tools
  registerSystemTools(server, client);

  // Collections & Fields
  registerCollectionTools(server, client);

  // Items (Staged & Live)
  registerItemTools(server, client);

  // Locales
  registerLocaleTools(server, client);

  // Assets
  registerAssetTools(server, client);

  // Forms
  registerFormTools(server, client);

  // Webhooks
  registerWebhookTools(server, client);

  // E-commerce
  registerEcommerceTools(server, client);

  // Custom Code
  registerCustomCodeTools(server, client);

  // Branches
  registerBranchTools(server, client);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("Webflow MCP server running on stdio", {
    version: "1.0.0",
    features: [
      "sites",
      "collections",
      "fields",
      "items_staged",
      "items_live",
      "publish",
      "unpublish",
      "locales",
      "assets",
      "forms",
      "webhooks",
      "ecommerce",
      "custom_code",
      "branches",
    ],
  });
}

main().catch((error) => {
  logger.error("Fatal error", {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
