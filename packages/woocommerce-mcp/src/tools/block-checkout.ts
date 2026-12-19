/**
 * Block Checkout management tools.
 * WooCommerce 10.0+ uses block-based checkout by default.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { WooClient } from "../api/client.js";
import {
  GetBlockCheckoutConfigSchema,
  UpdateBlockCheckoutConfigSchema,
} from "../schemas/index.js";

export function registerBlockCheckoutTools(server: McpServer, client: WooClient): void {
  // ─── woo_block_checkout_config ──────────────────────────────────────
  server.tool(
    "woo_block_checkout_config",
    "Get block checkout configuration. Returns whether block checkout is enabled and page IDs for terms/privacy policy.",
    GetBlockCheckoutConfigSchema.shape,
    async () => {
      try {
        const config = await client.getBlockCheckoutConfig();
        return mcpSuccess(config);
      } catch (error) {
        return mcpError(error, "woo_block_checkout_config");
      }
    },
  );

  // ─── woo_update_block_checkout_config ───────────────────────────────
  server.tool(
    "woo_update_block_checkout_config",
    "Update block checkout configuration. Can enable/disable block checkout and set terms/privacy policy page IDs.",
    UpdateBlockCheckoutConfigSchema.shape,
    async (p) => {
      try {
        const v = UpdateBlockCheckoutConfigSchema.parse(p);
        const config = await client.updateBlockCheckoutConfig(v);
        return mcpSuccess({
          ...config,
          message: "Block checkout configuration updated",
        });
      } catch (error) {
        return mcpError(error, "woo_update_block_checkout_config");
      }
    },
  );
}