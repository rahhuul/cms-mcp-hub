/**
 * @cmsmcp/strapi — MCP server for Strapi CMS
 *
 * Provides tools for managing Strapi via REST API:
 * - Collections: List, Get, Create, Update, Delete documents
 * - Single Types: Get, Update, Delete unique content
 * - Media Library: Files and Folders management
 * - Content Types: Schema introspection
 * - Users & Permissions: Users, Roles, API Tokens
 * - Generic: Raw API fetch for custom endpoints
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createLogger, requireEnv } from "@cmsmcp/shared";
import { StrapiClient } from "./api/client.js";
import { registerCollectionTools } from "./tools/collections.js";
import { registerSingleTypeTools } from "./tools/single-types.js";
import { registerMediaTools } from "./tools/media.js";
import { registerContentTypeTools } from "./tools/content-types.js";
import { registerUsersPermissionsTools } from "./tools/users-permissions.js";
import { registerGenericTools } from "./tools/generic.js";

const logger = createLogger("strapi");

async function main(): Promise<void> {
  const baseUrl = requireEnv("STRAPI_BASE_URL");
  const apiToken = requireEnv("STRAPI_API_TOKEN");

  const client = new StrapiClient({
    baseUrl,
    apiToken,
  });

  await client.connect();

  const server = new McpServer({
    name: "@cmsmcp/strapi",
    version: "1.0.0",
  });

  // Core content tools
  registerCollectionTools(server, client);
  registerSingleTypeTools(server, client);

  // Media Library
  registerMediaTools(server, client);

  // Content-Type Builder
  registerContentTypeTools(server, client);

  // Users & Permissions
  registerUsersPermissionsTools(server, client);

  // Generic
  registerGenericTools(server, client);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("Strapi MCP server running on stdio", {
    version: "1.0.0",
    baseUrl,
    features: ["collections", "single_types", "media_library", "content_types", "users_permissions", "generic_fetch"],
  });
}

main().catch((error) => {
  logger.error("Fatal error", {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
