/**
 * @cmsmcp/contentful — MCP server for Contentful CMS
 *
 * Provides tools for managing Contentful via Content Management API:
 * - Spaces: Info, listing
 * - Environments: List, get, create, delete
 * - Content Types: CRUD, activation
 * - Entries: CRUD, publish, unpublish, archive
 * - Assets: CRUD, process, publish, archive
 * - Webhooks: CRUD
 * - Locales: List
 * - Releases: CRUD, publish, validate
 * - Generic: Raw API access
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createLogger, requireEnv, optionalEnv } from "@cmsmcp/shared";
import { ContentfulClient } from "./api/client.js";
import { registerSpaceTools } from "./tools/spaces.js";
import { registerEnvironmentTools } from "./tools/environments.js";
import { registerContentTypeTools } from "./tools/content-types.js";
import { registerEntryTools } from "./tools/entries.js";
import { registerAssetTools } from "./tools/assets.js";
import { registerWebhookTools } from "./tools/webhooks.js";
import { registerLocaleTools } from "./tools/locales.js";
import { registerReleaseTools } from "./tools/releases.js";

const logger = createLogger("contentful");

async function main(): Promise<void> {
  const spaceId = requireEnv("CONTENTFUL_SPACE_ID");
  const environmentId = optionalEnv("CONTENTFUL_ENVIRONMENT_ID", "master");
  const accessToken = requireEnv("CONTENTFUL_ACCESS_TOKEN");
  const host = process.env.CONTENTFUL_HOST || "api.contentful.com";

  const client = new ContentfulClient({
    spaceId,
    environmentId,
    accessToken,
    host,
  });

  await client.connect();

  const server = new McpServer({
    name: "@cmsmcp/contentful",
    version: "1.0.0",
  });

  // Space tools
  registerSpaceTools(server, client);

  // Environment tools
  registerEnvironmentTools(server, client);

  // Content Type tools
  registerContentTypeTools(server, client);

  // Entry tools
  registerEntryTools(server, client);

  // Asset tools
  registerAssetTools(server, client);

  // Webhook tools
  registerWebhookTools(server, client);

  // Locale tools
  registerLocaleTools(server, client);

  // Release tools
  registerReleaseTools(server, client);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("Contentful MCP server running on stdio", {
    version: "1.0.0",
    spaceId,
    environmentId,
    features: ["spaces", "environments", "content_types", "entries", "assets", "webhooks", "locales", "releases"],
  });
}

main().catch((error) => {
  logger.error("Fatal error", {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
