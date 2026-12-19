/**
 * Content Type tools (7): list, get, create, update, delete, activate, deactivate
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ContentfulClient } from "../api/client.js";
import {
  ListContentTypesSchema,
  GetContentTypeSchema,
  CreateContentTypeSchema,
  UpdateContentTypeSchema,
  DeleteContentTypeSchema,
  ActivateContentTypeSchema,
  DeactivateContentTypeSchema,
} from "../schemas/index.js";

export function registerContentTypeTools(server: McpServer, client: ContentfulClient): void {
  // ─── 1. contentful_list_content_types ─────────────────────────────
  server.tool(
    "contentful_list_content_types",
    "List all content types with optional filtering and pagination.",
    ListContentTypesSchema.shape,
    async (params) => {
      try {
        const validated = ListContentTypesSchema.parse(params);
        const contentTypes = await client.listContentTypes(validated);
        return mcpSuccess(contentTypes);
      } catch (error) {
        return mcpError(error, "contentful_list_content_types");
      }
    },
  );

  // ─── 2. contentful_get_content_type ───────────────────────────────
  server.tool(
    "contentful_get_content_type",
    "Get a specific content type by ID with full field definitions.",
    GetContentTypeSchema.shape,
    async (params) => {
      try {
        const { content_type_id } = GetContentTypeSchema.parse(params);
        const contentType = await client.getContentType(content_type_id);
        return mcpSuccess(contentType);
      } catch (error) {
        return mcpError(error, "contentful_get_content_type");
      }
    },
  );

  // ─── 3. contentful_create_content_type ────────────────────────────
  server.tool(
    "contentful_create_content_type",
    "Create a new content type with custom fields, validations, and default values. Specify a custom ID or let the API generate one.",
    CreateContentTypeSchema.shape,
    async (params) => {
      try {
        const validated = CreateContentTypeSchema.parse(params);
        const { content_type_id, ...data } = validated;
        const contentType = await client.createContentType(content_type_id, data);
        return mcpSuccess({
          ...contentType,
          message: `Content Type '${data.name}' created with ID '${content_type_id}'`,
        });
      } catch (error) {
        return mcpError(error, "contentful_create_content_type");
      }
    },
  );

  // ─── 4. contentful_update_content_type ────────────────────────────
  server.tool(
    "contentful_update_content_type",
    "Update an existing content type. Supports partial updates to fields, validations, and metadata.",
    UpdateContentTypeSchema.shape,
    async (params) => {
      try {
        const validated = UpdateContentTypeSchema.parse(params);
        const { content_type_id, ...data } = validated;
        const contentType = await client.updateContentType(content_type_id, data);
        return mcpSuccess({
          ...contentType,
          message: `Content Type ${content_type_id} updated`,
        });
      } catch (error) {
        return mcpError(error, "contentful_update_content_type");
      }
    },
  );

  // ─── 5. contentful_delete_content_type ────────────────────────────
  server.tool(
    "contentful_delete_content_type",
    "Delete a content type by ID. The content type must be deactivated first.",
    DeleteContentTypeSchema.shape,
    async (params) => {
      try {
        const { content_type_id } = DeleteContentTypeSchema.parse(params);
        await client.deleteContentType(content_type_id);
        return mcpSuccess({ message: `Content Type ${content_type_id} deleted` });
      } catch (error) {
        return mcpError(error, "contentful_delete_content_type");
      }
    },
  );

  // ─── 6. contentful_activate_content_type ──────────────────────────
  server.tool(
    "contentful_activate_content_type",
    "Activate (publish) a content type to make it available for entry creation.",
    ActivateContentTypeSchema.shape,
    async (params) => {
      try {
        const { content_type_id } = ActivateContentTypeSchema.parse(params);
        const contentType = await client.activateContentType(content_type_id);
        return mcpSuccess({
          ...contentType,
          message: `Content Type ${content_type_id} activated`,
        });
      } catch (error) {
        return mcpError(error, "contentful_activate_content_type");
      }
    },
  );

  // ─── 7. contentful_deactivate_content_type ────────────────────────
  server.tool(
    "contentful_deactivate_content_type",
    "Deactivate (unpublish) a content type to prevent new entries from being created.",
    DeactivateContentTypeSchema.shape,
    async (params) => {
      try {
        const { content_type_id } = DeactivateContentTypeSchema.parse(params);
        const contentType = await client.deactivateContentType(content_type_id);
        return mcpSuccess({
          ...contentType,
          message: `Content Type ${content_type_id} deactivated`,
        });
      } catch (error) {
        return mcpError(error, "contentful_deactivate_content_type");
      }
    },
  );
}
