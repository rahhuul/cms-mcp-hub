/**
 * Metafield tools (1): list
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ShopifyClient } from "../api/client.js";
import { ListMetafieldsSchema } from "../schemas/index.js";

export function registerMetafieldTools(server: McpServer, client: ShopifyClient): void {
  // ─── 1. shopify_list_metafields ──────────────────────────────────
  server.tool(
    "shopify_list_metafields",
    "List metafields with optional filtering by namespace and key.",
    ListMetafieldsSchema.shape,
    async (params) => {
      try {
        const validated = ListMetafieldsSchema.parse(params);
        const result = await client.listMetafields(validated);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "shopify_list_metafields");
      }
    },
  );
}
