/**
 * System tools (3): list sites, get site, generic fetch
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { WebflowClient } from "../api/client.js";
import { ListSitesSchema, GetSiteSchema } from "../schemas/index.js";

export function registerSystemTools(server: McpServer, client: WebflowClient): void {
  // ─── 1. webflow_list_sites ────────────────────────────────────────
  server.tool(
    "webflow_list_sites",
    "List all sites accessible with the current API token.",
    ListSitesSchema.shape,
    async () => {
      try {
        const sites = await client.listSites();
        return mcpSuccess(sites);
      } catch (error) {
        return mcpError(error, "webflow_list_sites");
      }
    },
  );

  // ─── 2. webflow_get_site ──────────────────────────────────────────
  server.tool(
    "webflow_get_site",
    "Get detailed information about a specific site.",
    GetSiteSchema.shape,
    async (params) => {
      try {
        const { site_id } = GetSiteSchema.parse(params);
        const site = await client.getSite(site_id);
        return mcpSuccess(site);
      } catch (error) {
        return mcpError(error, "webflow_get_site");
      }
    },
  );
}
