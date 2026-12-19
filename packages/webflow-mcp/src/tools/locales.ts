/**
 * Locales tools (1): list locales
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { WebflowClient } from "../api/client.js";
import { ListLocalesSchema } from "../schemas/index.js";

export function registerLocaleTools(server: McpServer, client: WebflowClient): void {
  // ─── 1. webflow_list_locales ──────────────────────────────────────
  server.tool(
    "webflow_list_locales",
    "List all configured locales for a site with their display names and primary status.",
    ListLocalesSchema.shape,
    async (params) => {
      try {
        const { site_id } = ListLocalesSchema.parse(params);
        const locales = await client.listLocales(site_id);
        return mcpSuccess(locales);
      } catch (error) {
        return mcpError(error, "webflow_list_locales");
      }
    },
  );
}
