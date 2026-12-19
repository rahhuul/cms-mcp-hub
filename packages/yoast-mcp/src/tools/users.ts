/**
 * User tools (2): list, get
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { YoastClient } from "../api/client.js";
import { ListUsersSchema, GetUserSchema } from "../schemas/index.js";

export function registerUserTools(server: McpServer, client: YoastClient): void {
  // ─── 1. yoast_list_users ────────────────────────────────────────
  server.tool(
    "yoast_list_users",
    "List WordPress users with pagination, search, and filtering. Can filter to authors only.",
    ListUsersSchema.shape,
    async (params) => {
      try {
        const validated = ListUsersSchema.parse(params);
        const users = await client.listUsers(validated);
        return mcpSuccess(users);
      } catch (error) {
        return mcpError(error, "yoast_list_users");
      }
    },
  );

  // ─── 2. yoast_get_user ──────────────────────────────────────────
  server.tool("yoast_get_user", "Get a specific WordPress user by ID.", GetUserSchema.shape, async (params) => {
    try {
      const { user_id } = GetUserSchema.parse(params);
      const user = await client.getUser(user_id);
      return mcpSuccess(user);
    } catch (error) {
      return mcpError(error, "yoast_get_user");
    }
  });
}
