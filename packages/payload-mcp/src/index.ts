/**
 * @cmsmcp/payload — MCP server for Payload CMS
 *
 * Provides tools for managing Payload via REST API:
 * - Collections: CRUD, bulk operations, versions
 * - Globals: Get, Update
 * - Media: Upload
 * - Auth: Login, Me, Refresh, Forgot/Reset Password
 * - Generic: Raw API fetch for custom endpoints
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createLogger, requireEnv, optionalEnv } from "@cmsmcp/shared";
import { PayloadClient } from "./api/client.js";
import { registerCollectionTools } from "./tools/collections.js";
import { registerGlobalTools } from "./tools/globals.js";
import { registerMediaTools } from "./tools/media.js";
import { registerVersionTools } from "./tools/versions.js";
import { registerAuthTools } from "./tools/auth.js";
import { registerGenericTools } from "./tools/generic.js";
import { registerSystemTools } from "./tools/system.js";

const logger = createLogger("payload");

async function main(): Promise<void> {
  const baseUrl = requireEnv("PAYLOAD_BASE_URL");
  const apiKey = optionalEnv("PAYLOAD_API_KEY", "");
  const jwt = optionalEnv("PAYLOAD_JWT", "");
  const username = optionalEnv("PAYLOAD_USERNAME", "");
  const password = optionalEnv("PAYLOAD_PASSWORD", "");
  const collection = optionalEnv("PAYLOAD_AUTH_COLLECTION", "users");

  const client = new PayloadClient({
    baseUrl,
    apiKey: apiKey || undefined,
    jwt: jwt || undefined,
    username: username || undefined,
    password: password || undefined,
    collection: collection || undefined,
  });

  await client.connect();

  const server = new McpServer({
    name: "@cmsmcp/payload",
    version: "1.0.0",
  });

  // Core tools
  registerCollectionTools(server, client);
  registerGlobalTools(server, client);
  registerMediaTools(server, client);
  registerVersionTools(server, client);
  registerAuthTools(server, client);
  registerGenericTools(server, client);
  registerSystemTools(server, client);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("Payload MCP server running on stdio", {
    version: "1.0.0",
    baseUrl,
    features: ["collections", "globals", "media", "versions", "auth", "generic_fetch"],
  });
}

main().catch((error) => {
  logger.error("Fatal error", {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
