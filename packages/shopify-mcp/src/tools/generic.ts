/**
 * Generic tools (1): raw API fetch
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ShopifyClient } from "../api/client.js";
import { GenericRequestSchema } from "../schemas/index.js";

export function registerGenericTools(server: McpServer, client: ShopifyClient): void {
  // ─── 1. shopify_request ──────────────────────────────────────────
  server.tool(
    "shopify_request",
    "Make a generic API request to any Shopify Admin REST endpoint. Use for custom endpoints or unsupported operations.",
    GenericRequestSchema.shape,
    async (params) => {
      try {
        const { method, path, data, params: queryParams } = GenericRequestSchema.parse(params);
        const result = await client.request(method, path, data, queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "shopify_request");
      }
    },
  );
}
