/**
 * Comment Analytics tools.
 * Ghost 6.0+ supports comment analytics and engagement tracking.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import { GetCommentAnalyticsSchema } from "../schemas/index.js";

export function registerCommentAnalyticsTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_comment_analytics ────────────────────────────────────────
  server.tool(
    "ghost_comment_analytics",
    "Get comment analytics (total comments, reactions, top commenters). Optional filter by post and period. Requires Ghost 6.0+.",
    GetCommentAnalyticsSchema.shape,
    async (p) => {
      try {
        const v = GetCommentAnalyticsSchema.parse(p);
        const result = await client.getCommentAnalytics({
          post_id: v.post_id,
          period: v.period,
        });
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_comment_analytics");
      }
    },
  );
}
