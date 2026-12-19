/**
 * Custom Code tools (2): get site custom code, update site custom code
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { WebflowClient } from "../api/client.js";
import { GetSiteCustomCodeSchema, UpdateSiteCustomCodeSchema } from "../schemas/index.js";

export function registerCustomCodeTools(server: McpServer, client: WebflowClient): void {
  // ─── 1. webflow_get_site_custom_code ──────────────────────────────
  server.tool(
    "webflow_get_site_custom_code",
    "Get custom code configured for the site (head and body).",
    GetSiteCustomCodeSchema.shape,
    async (params) => {
      try {
        const { site_id } = GetSiteCustomCodeSchema.parse(params);
        const code = await client.getSiteCustomCode(site_id);
        return mcpSuccess(code);
      } catch (error) {
        return mcpError(error, "webflow_get_site_custom_code");
      }
    },
  );

  // ─── 2. webflow_update_site_custom_code ───────────────────────────
  server.tool(
    "webflow_update_site_custom_code",
    "Update custom code for the site (head and/or body).",
    UpdateSiteCustomCodeSchema.shape,
    async (params) => {
      try {
        const { site_id, ...data } = UpdateSiteCustomCodeSchema.parse(params);
        const result = await client.updateSiteCustomCode(site_id, data);
        return mcpSuccess({
          ...result,
          message: "Site custom code updated",
        });
      } catch (error) {
        return mcpError(error, "webflow_update_site_custom_code");
      }
    },
  );
}
