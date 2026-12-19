/**
 * Single types tools (3): get, update, delete
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { StrapiClient } from "../api/client.js";
import { GetSingleTypeSchema, UpdateSingleTypeSchema, DeleteSingleTypeSchema } from "../schemas/index.js";

export function registerSingleTypeTools(server: McpServer, client: StrapiClient): void {
  // ─── 1. strapi_get_single_type ────────────────────────────────────
  server.tool(
    "strapi_get_single_type",
    "Get a single type document (unique content like homepage, global settings). Supports population, field selection, and locale.",
    GetSingleTypeSchema.shape,
    async (params) => {
      try {
        const { single_type_uid, ...queryParams } = GetSingleTypeSchema.parse(params);
        const result = await client.findSingleType(single_type_uid, queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "strapi_get_single_type");
      }
    },
  );

  // ─── 2. strapi_update_single_type ──────────────────────────────────
  server.tool(
    "strapi_update_single_type",
    "Update a single type document. Provide data as attributes object. Can update draft or published version.",
    UpdateSingleTypeSchema.shape,
    async (params) => {
      try {
        const { single_type_uid, data, status } = UpdateSingleTypeSchema.parse(params);
        const result = await client.updateSingleType(single_type_uid, data, status ? { status } : undefined);
        return mcpSuccess({
          ...result,
          message: `Single type ${single_type_uid} updated`,
        });
      } catch (error) {
        return mcpError(error, "strapi_update_single_type");
      }
    },
  );

  // ─── 3. strapi_delete_single_type ──────────────────────────────────
  server.tool(
    "strapi_delete_single_type",
    "Delete a single type document. This removes the content but the single type definition remains.",
    DeleteSingleTypeSchema.shape,
    async (params) => {
      try {
        const { single_type_uid } = DeleteSingleTypeSchema.parse(params);
        await client.deleteSingleType(single_type_uid);
        return mcpSuccess({ message: `Single type ${single_type_uid} deleted` });
      } catch (error) {
        return mcpError(error, "strapi_delete_single_type");
      }
    },
  );
}
