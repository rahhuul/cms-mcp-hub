/**
 * Custom Member Fields tools.
 * Ghost 6.0+ supports custom member fields with various types.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import {
  ListCustomMemberFieldsSchema,
  CreateCustomMemberFieldSchema,
  UpdateCustomMemberFieldSchema,
} from "../schemas/index.js";

export function registerCustomFieldsTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_list_custom_member_fields ───────────────────────────────
  server.tool(
    "ghost_list_custom_member_fields",
    "List all custom member fields defined for the publication. Requires Ghost 6.0+.",
    ListCustomMemberFieldsSchema.shape,
    async () => {
      try {
        const result = await client.listCustomMemberFields();
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_list_custom_member_fields");
      }
    },
  );

  // ─── ghost_create_custom_member_field ──────────────────────────────
  server.tool(
    "ghost_create_custom_member_field",
    "Create a custom member field (text, number, boolean, select). Requires Ghost 6.0+.",
    CreateCustomMemberFieldSchema.shape,
    async (p) => {
      try {
        const v = CreateCustomMemberFieldSchema.parse(p);
        const result = await client.createCustomMemberField({
          key: v.key,
          label: v.label,
          type: v.type,
          required: v.required,
          options: v.options,
        });
        return mcpSuccess({
          ...result,
          message: `Custom member field '${v.label}' created`,
        });
      } catch (error) {
        return mcpError(error, "ghost_create_custom_member_field");
      }
    },
  );

  // ─── ghost_update_custom_member_field ──────────────────────────────
  server.tool(
    "ghost_update_custom_member_field",
    "Update a custom member field. Requires Ghost 6.0+.",
    UpdateCustomMemberFieldSchema.shape,
    async (p) => {
      try {
        const v = UpdateCustomMemberFieldSchema.parse(p);
        const result = await client.updateCustomMemberField(v.field_id, {
          key: v.key,
          label: v.label,
          type: v.type,
          required: v.required,
          options: v.options,
        });
        return mcpSuccess({
          ...result,
          message: `Custom member field ${v.field_id} updated`,
        });
      } catch (error) {
        return mcpError(error, "ghost_update_custom_member_field");
      }
    },
  );
}
