/**
 * Site tools (1): get site info
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { YoastClient } from "../api/client.js";
import { GetSiteInfoSchema } from "../schemas/index.js";

export function registerSiteTools(server: McpServer, client: YoastClient): void {
  // ─── 1. yoast_get_site_info ─────────────────────────────────────
  server.tool(
    "yoast_get_site_info",
    "Get WordPress site information including name, description, URL, and available REST API endpoints.",
    GetSiteInfoSchema.shape,
    async () => {
      try {
        const info = await client.getSiteInfo();
        return mcpSuccess(info);
      } catch (error) {
        return mcpError(error, "yoast_get_site_info");
      }
    },
  );
}
