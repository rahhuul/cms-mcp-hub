/**
 * WooCommerce MCP Beta Integration tools.
 * Native MCP (Model Context Protocol) support in WooCommerce 10.3+.
 * Built on WordPress Abilities API.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { WooClient } from "../api/client.js";
import {
  GetMCPBetaStatusSchema,
  SetMCPBetaEnabledSchema,
  ListMCPAbilitiesSchema,
} from "../schemas/index.js";

export function registerMCPBetaTools(server: McpServer, client: WooClient): void {
  // ─── woo_mcp_status ─────────────────────────────────────────────────
  server.tool(
    "woo_mcp_status",
    "Get WooCommerce MCP beta status. Returns whether MCP is enabled, version, and exposed abilities. Requires WC 10.3+.",
    GetMCPBetaStatusSchema.shape,
    async () => {
      try {
        const status = await client.getMCPBetaStatus();
        return mcpSuccess(status);
      } catch (error) {
        return mcpError(error, "woo_mcp_status");
      }
    },
  );

  // ─── woo_mcp_set_enabled ────────────────────────────────────────────
  server.tool(
    "woo_mcp_set_enabled",
    "Enable or disable WooCommerce MCP beta integration. When enabled, WooCommerce exposes abilities via WordPress Abilities API for AI agents. Requires WC 10.3+.",
    SetMCPBetaEnabledSchema.shape,
    async (p) => {
      try {
        const v = SetMCPBetaEnabledSchema.parse(p);
        const status = await client.setMCPBetaEnabled(v.enabled);
        return mcpSuccess({
          ...status,
          message: v.enabled ? "WooCommerce MCP beta enabled" : "WooCommerce MCP beta disabled",
        });
      } catch (error) {
        return mcpError(error, "woo_mcp_set_enabled");
      }
    },
  );

  // ─── woo_mcp_abilities ──────────────────────────────────────────────
  server.tool(
    "woo_mcp_abilities",
    "List all MCP abilities exposed by WooCommerce. These are the operations that AI agents can invoke via the Abilities API. Requires WC 10.3+ and MCP enabled.",
    ListMCPAbilitiesSchema.shape,
    async () => {
      try {
        const abilities = await client.listMCPAbilities();
        return mcpSuccess({
          abilities,
          count: abilities.length,
        });
      } catch (error) {
        return mcpError(error, "woo_mcp_abilities");
      }
    },
  );
}