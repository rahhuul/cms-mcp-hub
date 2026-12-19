/**
 * Custom Member Fields tools (set values).
 * Ghost 6.0+ supports setting custom field values on members.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import { SetCustomMemberFieldSchema } from "../schemas/index.js";

export function registerCustomMemberFieldsTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_set_custom_member_field ──────────────────────────────────
  server.tool(
    "ghost_set_custom_member_field",
    "Set a custom field value for a member. Requires Ghost 6.0+.",
    SetCustomMemberFieldSchema.shape,
    async (p) => {
      try {
        const v = SetCustomMemberFieldSchema.parse(p);
        await client.setCustomMemberField(v.member_id, v.field_key, v.value);
        return mcpSuccess({ message: `Custom field '${v.field_key}' set for member ${v.member_id}` });
      } catch (error) {
        return mcpError(error, "ghost_set_custom_member_field");
      }
    },
  );
}
