/**
 * Generic tools (1): raw API fetch
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { StrapiClient } from "../api/client.js";
import { GenericFetchSchema } from "../schemas/index.js";

export function registerGenericTools(server: McpServer, client: StrapiClient): void {
  // ─── 1. strapi_fetch ───────────────────────────────────────────────
  server.tool(
    "strapi_fetch",
    "Make a generic API request to any Strapi endpoint. Use for custom endpoints or unsupported operations. Provide path, method, query params, and body.",
    GenericFetchSchema.shape,
    async (params) => {
      try {
        const { path, method, query, body } = GenericFetchSchema.parse(params);
        const result = await client.fetch(path, {
          method,
          query,
          body,
        });
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "strapi_fetch");
      }
    },
  );
}
