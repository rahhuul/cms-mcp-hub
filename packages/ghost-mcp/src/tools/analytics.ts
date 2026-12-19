/**
 * Built-in Analytics tools.
 * Ghost 6.0+ includes built-in cookie-free analytics.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import { GetAnalyticsReportSchema } from "../schemas/index.js";

export function registerAnalyticsTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_analytics_report ────────────────────────────────────────
  server.tool(
    "ghost_analytics_report",
    "Get built-in analytics report for the site. Cookie-free, privacy-friendly. Supports period filtering (day, week, month, year). Requires Ghost 6.0+.",
    GetAnalyticsReportSchema.shape,
    async (p) => {
      try {
        const v = GetAnalyticsReportSchema.parse(p);
        const report = await client.getAnalyticsReport({
          period: v.period,
          date_min: v.date_min,
          date_max: v.date_max,
        });
        return mcpSuccess(report);
      } catch (error) {
        return mcpError(error, "ghost_analytics_report");
      }
    },
  );
}
