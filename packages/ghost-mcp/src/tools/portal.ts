/**
 * Portal Customization tools.
 * Ghost 6.0+ supports portal customization for member-facing UI.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import { GetPortalConfigSchema, UpdatePortalConfigSchema } from "../schemas/index.js";

export function registerPortalTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_get_portal_config ───────────────────────────────────────
  server.tool(
    "ghost_get_portal_config",
    "Get portal configuration including branding and hero section. Requires Ghost 6.0+.",
    GetPortalConfigSchema.shape,
    async () => {
      try {
        const config = await client.getPortalConfig();
        return mcpSuccess(config);
      } catch (error) {
        return mcpError(error, "ghost_get_portal_config");
      }
    },
  );

  // ─── ghost_update_portal_config ────────────────────────────────────
  server.tool(
    "ghost_update_portal_config",
    "Update portal configuration (branding, hero section). Requires Ghost 6.0+.",
    UpdatePortalConfigSchema.shape,
    async (p) => {
      try {
        const v = UpdatePortalConfigSchema.parse(p);
        await client.updatePortalConfig(v);
        return mcpSuccess({ message: "Portal configuration updated" });
      } catch (error) {
        return mcpError(error, "ghost_update_portal_config");
      }
    },
  );
}
