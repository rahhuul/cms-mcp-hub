/**
 * Member Location tools.
 * Ghost 6.0+ supports member geographic location tracking.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import { GetMemberLocationSchema } from "../schemas/index.js";

export function registerMemberLocationTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_get_member_location ─────────────────────────────────────
  server.tool(
    "ghost_get_member_location",
    "Get geographic location info for a member (country, region, city, timezone). Requires Ghost 6.0+.",
    GetMemberLocationSchema.shape,
    async (p) => {
      try {
        const v = GetMemberLocationSchema.parse(p);
        const result = await client.getMemberLocation(v.member_id);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_get_member_location");
      }
    },
  );
}
