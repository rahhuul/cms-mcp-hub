/**
 * Member Segmentation / Labels tools.
 * Ghost 6.0+ supports member labels and segmentation.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import { ListMembersWithLabelsSchema, AddMemberLabelsSchema, RemoveMemberLabelsSchema } from "../schemas/index.js";

export function registerMemberSegmentationTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_list_members_with_labels ────────────────────────────────
  server.tool(
    "ghost_list_members_with_labels",
    "List members with their labels for segmentation. Filter by label or status. Requires Ghost 6.0+.",
    ListMembersWithLabelsSchema.shape,
    async (p) => {
      try {
        const v = ListMembersWithLabelsSchema.parse(p);
        const result = await client.listMembersWithLabels({
          label: v.label,
          status: v.status,
        });
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_list_members_with_labels");
      }
    },
  );

  // ─── ghost_add_member_labels ───────────────────────────────────────
  server.tool(
    "ghost_add_member_labels",
    "Add labels to a member for segmentation and targeting. Requires Ghost 6.0+.",
    AddMemberLabelsSchema.shape,
    async (p) => {
      try {
        const v = AddMemberLabelsSchema.parse(p);
        await client.addMemberLabels(v.member_id, v.labels);
        return mcpSuccess({ message: `Labels added to member ${v.member_id}` });
      } catch (error) {
        return mcpError(error, "ghost_add_member_labels");
      }
    },
  );

  // ─── ghost_remove_member_labels ────────────────────────────────────
  server.tool(
    "ghost_remove_member_labels",
    "Remove labels from a member. Requires Ghost 6.0+.",
    RemoveMemberLabelsSchema.shape,
    async (p) => {
      try {
        const v = RemoveMemberLabelsSchema.parse(p);
        await client.removeMemberLabels(v.member_id, v.labels);
        return mcpSuccess({ message: `Labels removed from member ${v.member_id}` });
      } catch (error) {
        return mcpError(error, "ghost_remove_member_labels");
      }
    },
  );
}
