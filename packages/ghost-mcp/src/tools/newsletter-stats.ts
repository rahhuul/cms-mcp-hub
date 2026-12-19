/**
 * Newsletter Stats tools.
 * Ghost 5.0+ supports newsletter statistics (sent, opened, clicked, unsubscribed).
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import { GetNewsletterStatsSchema } from "../schemas/index.js";

export function registerNewsletterStatsTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_get_newsletter_stats ──────────────────────────────────────
  server.tool(
    "ghost_get_newsletter_stats",
    "Get newsletter statistics (sent, opened, clicked, unsubscribed). Requires Ghost 5.0+.",
    GetNewsletterStatsSchema.shape,
    async (p) => {
      try {
        const v = GetNewsletterStatsSchema.parse(p);
        const stats = await client.getNewsletterStats(v.newsletter_id);
        return mcpSuccess(stats);
      } catch (error) {
        return mcpError(error, "ghost_get_newsletter_stats");
      }
    },
  );
}
