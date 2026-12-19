/**
 * Newsletter Design tools.
 * Ghost 6.0+ supports newsletter design customization (layout, colors, fonts).
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import { GetNewsletterDesignSchema, UpdateNewsletterDesignSchema } from "../schemas/index.js";

export function registerNewsletterDesignTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_get_newsletter_design ────────────────────────────────────
  server.tool(
    "ghost_get_newsletter_design",
    "Get newsletter design configuration (layout, colors, fonts). Requires Ghost 6.0+.",
    GetNewsletterDesignSchema.shape,
    async (p) => {
      try {
        const v = GetNewsletterDesignSchema.parse(p);
        const result = await client.getNewsletterDesign(v.newsletter_id);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_get_newsletter_design");
      }
    },
  );

  // ─── ghost_update_newsletter_design ─────────────────────────────────
  server.tool(
    "ghost_update_newsletter_design",
    "Update newsletter design (layout, colors, fonts). Requires Ghost 6.0+.",
    UpdateNewsletterDesignSchema.shape,
    async (p) => {
      try {
        const v = UpdateNewsletterDesignSchema.parse(p);
        const result = await client.updateNewsletterDesign(v.newsletter_id, {
          layout: v.layout,
          colors: v.colors,
          fonts: v.fonts,
        });
        return mcpSuccess({
          ...result,
          message: `Newsletter design updated for ${v.newsletter_id}`,
        });
      } catch (error) {
        return mcpError(error, "ghost_update_newsletter_design");
      }
    },
  );
}
