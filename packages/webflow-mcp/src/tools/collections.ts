/**
 * Collection tools (7): list, get, create, delete, fields
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { WebflowClient } from "../api/client.js";
import {
  ListCollectionsSchema,
  GetCollectionSchema,
  CreateCollectionSchema,
  DeleteCollectionSchema,
  CreateFieldSchema,
  UpdateFieldSchema,
  DeleteFieldSchema,
} from "../schemas/index.js";

export function registerCollectionTools(server: McpServer, client: WebflowClient): void {
  // ─── 1. webflow_list_collections ───────────────────────────────────
  server.tool(
    "webflow_list_collections",
    "List all CMS collections for a site with pagination. Returns collection schemas, field definitions, and item counts.",
    ListCollectionsSchema.shape,
    async (params) => {
      try {
        const validated = ListCollectionsSchema.parse(params);
        const { site_id, ...pagination } = validated;
        const collections = await client.listCollections(site_id, pagination);
        return mcpSuccess(collections);
      } catch (error) {
        return mcpError(error, "webflow_list_collections");
      }
    },
  );

  // ─── 2. webflow_get_collection ─────────────────────────────────────
  server.tool(
    "webflow_get_collection",
    "Get a specific CMS collection by ID with full schema and field definitions.",
    GetCollectionSchema.shape,
    async (params) => {
      try {
        const { site_id, collection_id } = GetCollectionSchema.parse(params);
        const collection = await client.getCollection(site_id, collection_id);
        return mcpSuccess(collection);
      } catch (error) {
        return mcpError(error, "webflow_get_collection");
      }
    },
  );

  // ─── 3. webflow_create_collection ──────────────────────────────────
  server.tool(
    "webflow_create_collection",
    "Create a new CMS collection with custom fields. Define field types, validation, and options.",
    CreateCollectionSchema.shape,
    async (params) => {
      try {
        const validated = CreateCollectionSchema.parse(params);
        const { site_id, ...data } = validated;
        const collection = await client.createCollection(site_id, data);
        return mcpSuccess({
          ...collection,
          message: `Collection '${data.name}' created`,
        });
      } catch (error) {
        return mcpError(error, "webflow_create_collection");
      }
    },
  );

  // ─── 4. webflow_delete_collection ──────────────────────────────────
  server.tool(
    "webflow_delete_collection",
    "Delete a CMS collection and all its items. This action is irreversible.",
    DeleteCollectionSchema.shape,
    async (params) => {
      try {
        const { site_id, collection_id } = DeleteCollectionSchema.parse(params);
        await client.deleteCollection(site_id, collection_id);
        return mcpSuccess({ message: `Collection ${collection_id} deleted` });
      } catch (error) {
        return mcpError(error, "webflow_delete_collection");
      }
    },
  );

  // ─── 5. webflow_create_field ───────────────────────────────────────
  server.tool(
    "webflow_create_field",
    "Add a new field to a CMS collection. Supports all Webflow field types including references.",
    CreateFieldSchema.shape,
    async (params) => {
      try {
        const validated = CreateFieldSchema.parse(params);
        const { site_id, collection_id, ...fieldData } = validated;
        const field = await client.createField(site_id, collection_id, fieldData);
        return mcpSuccess({
          ...field,
          message: `Field '${fieldData.name}' added to collection`,
        });
      } catch (error) {
        return mcpError(error, "webflow_create_field");
      }
    },
  );

  // ─── 6. webflow_update_field ───────────────────────────────────────
  server.tool(
    "webflow_update_field",
    "Update an existing CMS collection field's properties.",
    UpdateFieldSchema.shape,
    async (params) => {
      try {
        const validated = UpdateFieldSchema.parse(params);
        const { site_id, collection_id, field_id, ...data } = validated;
        const field = await client.updateField(site_id, collection_id, field_id, data);
        return mcpSuccess({
          ...field,
          message: `Field ${field_id} updated`,
        });
      } catch (error) {
        return mcpError(error, "webflow_update_field");
      }
    },
  );

  // ─── 7. webflow_delete_field ───────────────────────────────────────
  server.tool(
    "webflow_delete_field",
    "Remove a field from a CMS collection. This deletes the field and all its data.",
    DeleteFieldSchema.shape,
    async (params) => {
      try {
        const { site_id, collection_id, field_id } = DeleteFieldSchema.parse(params);
        await client.deleteField(site_id, collection_id, field_id);
        return mcpSuccess({ message: `Field ${field_id} deleted` });
      } catch (error) {
        return mcpError(error, "webflow_delete_field");
      }
    },
  );
}
