/**
 * Content-Type Builder tools (2): list content types, get content type schema
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { StrapiClient } from "../api/client.js";
import { ListContentTypesSchema, GetContentTypeSchema } from "../schemas/index.js";

export function registerContentTypeTools(server: McpServer, client: StrapiClient): void {
  // ─── 1. strapi_list_content_types ──────────────────────────────────
  server.tool(
    "strapi_list_content_types",
    "List all content type schemas (collection types and single types) with their attributes, relations, and configuration.",
    ListContentTypesSchema.shape,
    async () => {
      try {
        const schemas = await client.getContentTypeSchemas();
        return mcpSuccess(schemas);
      } catch (error) {
        return mcpError(error, "strapi_list_content_types");
      }
    },
  );

  // ─── 2. strapi_get_content_type ────────────────────────────────────
  server.tool(
    "strapi_get_content_type",
    "Get a specific content type schema by UID. Returns full attribute definitions, relations, and configuration.",
    GetContentTypeSchema.shape,
    async (params) => {
      try {
        const { uid } = GetContentTypeSchema.parse(params);
        const schema = await client.getContentTypeSchema(uid);
        return mcpSuccess(schema);
      } catch (error) {
        return mcpError(error, "strapi_get_content_type");
      }
    },
  );
}
