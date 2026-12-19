/**
 * @cmsmcp/framer — MCP server for Framer CMS
 *
 * Provides tools for managing Framer via Server API:
 * - Content: Collections, Fields, Items CRUD
 * - Publishing: Preview, Deploy, Deployments, Changes
 * - Redirects: URL redirect management
 * - Localization: Locales, Groups, String data
 * - Branching: Branch management
 * - System: Project info, User, Publish status
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createLogger, requireEnv } from "@cmsmcp/shared";
import { FramerClient } from "./api/client.js";
import { registerContentTools } from "./tools/content.js";
import { registerPublishingTools } from "./tools/publishing.js";
import { registerRedirectTools } from "./tools/redirects.js";
import { registerLocalizationTools } from "./tools/localization.js";
import { registerBranchingTools } from "./tools/branching.js";
import { registerSystemTools } from "./tools/system.js";

const logger = createLogger("framer");

async function main(): Promise<void> {
  const projectUrl = requireEnv("FRAMER_PROJECT_URL");
  const apiKey = requireEnv("FRAMER_API_KEY");

  const client = new FramerClient({
    projectUrl,
    apiKey,
  });

  await client.connect();

  const server = new McpServer({
    name: "@cmsmcp/framer",
    version: "1.0.0",
  });

  // Core content tools
  registerContentTools(server, client);
  registerSystemTools(server, client);

  // Publishing & Deployment
  registerPublishingTools(server, client);

  // Redirects
  registerRedirectTools(server, client);

  // Localization
  registerLocalizationTools(server, client);

  // Branching
  registerBranchingTools(server, client);

  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("Framer MCP server running on stdio", {
    version: "1.0.0",
    projectUrl,
    features: ["collections", "fields", "items", "publishing", "deploy", "redirects", "localization", "branching"],
  });
}

main().catch((error) => {
  logger.error("Fatal error", {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
