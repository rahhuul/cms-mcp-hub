/**
 * @cmsmcp/yoast — MCP server for Yoast SEO
 *
 * Provides tools for managing Yoast SEO via WordPress REST API:
 * - SEO: Get SEO head by URL, get post SEO metadata
 * - Posts: CRUD with Yoast SEO meta fields
 * - Taxonomies: Categories and Tags CRUD
 * - Users: List, get
 * - Site: Info
 * - Generic: Raw API fetch
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createLogger, requireEnv, optionalEnv } from "@cmsmcp/shared";
import { YoastClient } from "./api/client.js";
import { registerSeoTools } from "./tools/seo.js";
import { registerPostTools } from "./tools/posts.js";
import { registerTaxonomyTools } from "./tools/taxonomies.js";
import { registerUserTools } from "./tools/users.js";
import { registerSiteTools } from "./tools/site.js";
import { GenericRequestSchema } from "./schemas/index.js";

const logger = createLogger("yoast");

async function main(): Promise<void> {
  const siteUrl = requireEnv("YOAST_SITE_URL");
  const username = optionalEnv("YOAST_USERNAME", "");
  const password = optionalEnv("YOAST_PASSWORD", "");
  const accessToken = optionalEnv("YOAST_ACCESS_TOKEN", "");

  const client = new YoastClient({
    siteUrl,
    username: username || undefined,
    password: password || undefined,
    accessToken: accessToken || undefined,
  });

  await client.connect();

  const server = new McpServer({
    name: "@cmsmcp/yoast",
    version: "1.0.0",
  });

  // SEO tools
  registerSeoTools(server, client);

  // Post tools
  registerPostTools(server, client);

  // Taxonomy tools
  registerTaxonomyTools(server, client);

  // User tools
  registerUserTools(server, client);

  // Site tools
  registerSiteTools(server, client);

  // Generic API tool
  server.tool(
    "yoast_request",
    "Make a generic API request to any WordPress REST API endpoint with Yoast extensions. Use for custom endpoints or unsupported operations.",
    GenericRequestSchema.shape,
    async (params) => {
      try {
        const { method, path, data, query } = GenericRequestSchema.parse(params);
        const result = await client.request(method, path, data, query);
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return {
          content: [
            { type: "text", text: JSON.stringify({ error: error instanceof Error ? error.message : String(error) }) },
          ],
          isError: true,
        };
      }
    },
  );

  const transport = new StdioServerTransport();
  await server.connect(transport);
  logger.info("Yoast MCP server running on stdio", {
    version: "1.0.0",
    siteUrl,
    features: [
      "seo_head",
      "post_seo",
      "posts_crud",
      "post_meta",
      "categories",
      "tags",
      "users",
      "site_info",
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
