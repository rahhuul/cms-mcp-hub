/**
 * Users & Permissions tools (4): list users, get user, list roles, list API tokens
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { StrapiClient } from "../api/client.js";
import { ListUsersSchema, GetUserSchema, ListRolesSchema, ListApiTokensSchema } from "../schemas/index.js";

export function registerUsersPermissionsTools(server: McpServer, client: StrapiClient): void {
  // ─── 1. strapi_list_users ──────────────────────────────────────────
  server.tool(
    "strapi_list_users",
    "List Strapi users (admin panel users) with pagination, sorting, filtering, and population.",
    ListUsersSchema.shape,
    async (params) => {
      try {
        const validated = ListUsersSchema.parse(params);
        const { ...queryParams } = validated;
        const result = await client.findUsers(queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "strapi_list_users");
      }
    },
  );

  // ─── 2. strapi_get_user ────────────────────────────────────────────
  server.tool(
    "strapi_get_user",
    "Get a specific Strapi user by ID with optional population and field selection.",
    GetUserSchema.shape,
    async (params) => {
      try {
        const { user_id, ...queryParams } = GetUserSchema.parse(params);
        const result = await client.findOneUser(user_id, queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "strapi_get_user");
      }
    },
  );

  // ─── 3. strapi_list_roles ──────────────────────────────────────────
  server.tool(
    "strapi_list_roles",
    "List all Strapi roles (admin and API roles) with their permissions and configuration.",
    ListRolesSchema.shape,
    async (params) => {
      try {
        const validated = ListRolesSchema.parse(params);
        const { ...queryParams } = validated;
        const result = await client.findRoles(queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "strapi_list_roles");
      }
    },
  );

  // ─── 4. strapi_list_api_tokens ─────────────────────────────────────
  server.tool(
    "strapi_list_api_tokens",
    "List all API tokens with their types, permissions, and metadata.",
    ListApiTokensSchema.shape,
    async (params) => {
      try {
        const validated = ListApiTokensSchema.parse(params);
        const { ...queryParams } = validated;
        const result = await client.findApiTokens(queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "strapi_list_api_tokens");
      }
    },
  );
}
