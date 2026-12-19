/**
 * Shop tools (1): get shop info
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ShopifyClient } from "../api/client.js";
import { GetShopSchema } from "../schemas/index.js";

export function registerShopTools(server: McpServer, client: ShopifyClient): void {
  // ─── 1. shopify_get_shop ─────────────────────────────────────────
  server.tool(
    "shopify_get_shop",
    "Get shop information including name, email, domain, currency, and settings.",
    GetShopSchema.shape,
    async () => {
      try {
        const result = await client.getShop();
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "shopify_get_shop");
      }
    },
  );
}
