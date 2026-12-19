/**
 * Version tools (6): list collection versions, get collection version, restore collection version,
 * list global versions, get global version, restore global version
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { PayloadClient } from "../api/client.js";
import {
  ListVersionsSchema,
  GetVersionSchema,
  RestoreVersionSchema,
  ListGlobalVersionsSchema,
  GetGlobalVersionSchema,
  RestoreGlobalVersionSchema,
} from "../schemas/index.js";

export function registerVersionTools(server: McpServer, client: PayloadClient): void {
  // ─── Collection Versions ──────────────────────────────────────────

  // ─── 1. payload_list_versions ─────────────────────────────────────
  server.tool(
    "payload_list_versions",
    "List document versions for a collection with filtering, pagination, and population.",
    ListVersionsSchema.shape,
    async (params) => {
      try {
        const validated = ListVersionsSchema.parse(params);
        const { collection, ...queryParams } = validated;
        const result = await client.findVersions(collection, queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "payload_list_versions");
      }
    },
  );

  // ─── 2. payload_get_version ───────────────────────────────────────
  server.tool(
    "payload_get_version",
    "Get a specific document version by ID with optional population.",
    GetVersionSchema.shape,
    async (params) => {
      try {
        const { collection, id, ...queryParams } = GetVersionSchema.parse(params);
        const result = await client.findVersionByID(collection, id, queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "payload_get_version");
      }
    },
  );

  // ─── 3. payload_restore_version ───────────────────────────────────
  server.tool(
    "payload_restore_version",
    "Restore a document to a previous version by version ID.",
    RestoreVersionSchema.shape,
    async (params) => {
      try {
        const { collection, id } = RestoreVersionSchema.parse(params);
        const result = await client.restoreVersion(collection, id);
        return mcpSuccess({
          ...result,
          message: `Document restored to version ${id}`,
        });
      } catch (error) {
        return mcpError(error, "payload_restore_version");
      }
    },
  );

  // ─── Global Versions ──────────────────────────────────────────────

  // ─── 4. payload_list_global_versions ──────────────────────────────
  server.tool(
    "payload_list_global_versions",
    "List global versions for a global by slug with filtering and pagination.",
    ListGlobalVersionsSchema.shape,
    async (params) => {
      try {
        const validated = ListGlobalVersionsSchema.parse(params);
        const { slug, ...queryParams } = validated;
        const result = await client.findGlobalVersions(slug, queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "payload_list_global_versions");
      }
    },
  );

  // ─── 5. payload_get_global_version ────────────────────────────────
  server.tool(
    "payload_get_global_version",
    "Get a specific global version by ID with optional population.",
    GetGlobalVersionSchema.shape,
    async (params) => {
      try {
        const { slug, id, ...queryParams } = GetGlobalVersionSchema.parse(params);
        const result = await client.findGlobalVersionByID(slug, id, queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "payload_get_global_version");
      }
    },
  );

  // ─── 6. payload_restore_global_version ────────────────────────────
  server.tool(
    "payload_restore_global_version",
    "Restore a global to a previous version by version ID.",
    RestoreGlobalVersionSchema.shape,
    async (params) => {
      try {
        const { slug, id } = RestoreGlobalVersionSchema.parse(params);
        const result = await client.restoreGlobalVersion(slug, id);
        return mcpSuccess({
          ...result,
          message: `Global ${slug} restored to version ${id}`,
        });
      } catch (error) {
        return mcpError(error, "payload_restore_global_version");
      }
    },
  );
}
