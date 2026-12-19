/**
 * Content tools (10): collections, fields, items
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { FramerClient } from "../api/client.js";
import {
  ListCollectionsSchema,
  GetCollectionSchema,
  CreateCollectionSchema,
  CreateManagedCollectionSchema,
  GetManagedCollectionsSchema,
  GetCollectionFieldsSchema,
  AddCollectionFieldSchema,
  ListItemsSchema,
  CreateItemSchema,
  UpdateItemSchema,
  DeleteItemsSchema,
  UpsertItemsSchema,
} from "../schemas/index.js";

export function registerContentTools(server: McpServer, client: FramerClient): void {
  // ─── 1. framer_list_collections ─────────────────────────────────────
  server.tool(
    "framer_list_collections",
    "List all CMS collections in the Framer project (both managed and unmanaged). Returns collection names, slugs, field schemas, and item counts.",
    ListCollectionsSchema.shape,
    async (params) => {
      try {
        ListCollectionsSchema.parse(params);
        const collections = await client.getCollections();
        return mcpSuccess(collections);
      } catch (error) {
        return mcpError(error, "framer_list_collections");
      }
    },
  );

  // ─── 2. framer_get_collection ──────────────────────────────────────
  server.tool(
    "framer_get_collection",
    "Get a specific CMS collection by ID with full field definitions.",
    GetCollectionSchema.shape,
    async (params) => {
      try {
        const { collection_id } = GetCollectionSchema.parse(params);
        const collection = await client.getCollection(collection_id);
        return mcpSuccess(collection);
      } catch (error) {
        return mcpError(error, "framer_get_collection");
      }
    },
  );

  // ─── 3. framer_create_collection ───────────────────────────────────
  server.tool(
    "framer_create_collection",
    "Create a new unmanaged CMS collection (user-editable in Framer UI).",
    CreateCollectionSchema.shape,
    async (params) => {
      try {
        const { name, slug } = CreateCollectionSchema.parse(params);
        const collection = await client.createCollection(name, slug);
        return mcpSuccess({
          ...collection,
          message: `Collection '${validated.name}' created`,
        });
      } catch (error) {
        return mcpError(error, "framer_create_collection");
      }
    },
  );

  // ─── 4. framer_create_managed_collection ───────────────────────────
  server.tool(
    "framer_create_managed_collection",
    "Create a new plugin-managed CMS collection (controlled by API, not editable in Framer UI).",
    CreateManagedCollectionSchema.shape,
    async (params) => {
      try {
        const validated = CreateManagedCollectionSchema.parse(params);
        const collection = await client.createManagedCollection(validated.name, validated.slug);
        return mcpSuccess({
          ...collection,
          message: `Managed collection '${validated.name}' created`,
        });
      } catch (error) {
        return mcpError(error, "framer_create_managed_collection");
      }
    },
  );

  // ─── 5. framer_list_managed_collections ────────────────────────────
  server.tool(
    "framer_list_managed_collections",
    "List all plugin-managed collections for the current project.",
    GetManagedCollectionsSchema.shape,
    async (params) => {
      try {
        GetManagedCollectionsSchema.parse(params);
        const collections = await client.getManagedCollections();
        return mcpSuccess(collections);
      } catch (error) {
        return mcpError(error, "framer_list_managed_collections");
      }
    },
  );

  // ─── 6. framer_get_collection_fields ───────────────────────────────
  server.tool(
    "framer_get_collection_fields",
    "Get all fields (columns) for a specific collection with their types and options.",
    GetCollectionFieldsSchema.shape,
    async (params) => {
      try {
        const { collection_id } = GetCollectionFieldsSchema.parse(params);
        const fields = await client.getFields(collection_id);
        return mcpSuccess(fields);
      } catch (error) {
        return mcpError(error, "framer_get_collection_fields");
      }
    },
  );

  // ─── 7. framer_add_collection_field ────────────────────────────────
  server.tool(
    "framer_add_collection_field",
    "Add a new field to a collection. Supports all Framer field types including enum with options.",
    AddCollectionFieldSchema.shape,
    async (params) => {
      try {
        const validated = AddCollectionFieldSchema.parse(params);
        const { collection_id, ...fieldData } = validated;
        const field = await client.addField(collection_id, fieldData);
        return mcpSuccess({
          ...field,
          message: `Field '${fieldData.name}' added to collection`,
        });
      } catch (error) {
        return mcpError(error, "framer_add_collection_field");
      }
    },
  );

  // ─── 8. framer_list_items ──────────────────────────────────────────
  server.tool(
    "framer_list_items",
    "List all items in a CMS collection with their field data, slugs, and draft status. Supports pagination.",
    ListItemsSchema.shape,
    async (params) => {
      try {
        const { collection_id, ...pagination } = ListItemsSchema.parse(params);
        const items = await client.getItems(collection_id);
        // Apply pagination manually since SDK doesn't support it natively
        const start = pagination.offset;
        const end = start + pagination.limit;
        const paginatedItems = items.slice(start, end);
        return mcpSuccess({
          items: paginatedItems,
          total: items.length,
          limit: pagination.limit,
          offset: pagination.offset,
        });
      } catch (error) {
        return mcpError(error, "framer_list_items");
      }
    },
  );

  // ─── 9. framer_create_item ─────────────────────────────────────────
  server.tool(
    "framer_create_item",
    "Create a new item in a CMS collection. Provide field data keyed by field ID with type and value.",
    CreateItemSchema.shape,
    async (params) => {
      try {
        const validated = CreateItemSchema.parse(params);
        const { collection_id, slug, field_data } = validated;
        await client.addItems(collection_id, [{ slug, fieldData: field_data }]);
        return mcpSuccess({
          message: `Item '${slug}' created in collection`,
          slug,
        });
      } catch (error) {
        return mcpError(error, "framer_create_item");
      }
    },
  );

  // ─── 10. framer_update_item ────────────────────────────────────────
  server.tool(
    "framer_update_item",
    "Update an existing CMS item's slug, field data, or draft status.",
    UpdateItemSchema.shape,
    async (params) => {
      try {
        const { collection_id, item_id, ...data } = UpdateItemSchema.parse(params);
        const item = await client.updateItem(collection_id, item_id, data);
        return mcpSuccess({
          ...item,
          message: `Item '${item.slug}' updated`,
        });
      } catch (error) {
        return mcpError(error, "framer_update_item");
      }
    },
  );

  // ─── 11. framer_delete_items ───────────────────────────────────────
  server.tool(
    "framer_delete_items",
    "Delete one or more items from a CMS collection by their IDs.",
    DeleteItemsSchema.shape,
    async (params) => {
      try {
        const { collection_id, item_ids } = DeleteItemsSchema.parse(params);
        await client.removeItems(collection_id, item_ids);
        return mcpSuccess({ message: `${item_ids.length} item(s) deleted` });
      } catch (error) {
        return mcpError(error, "framer_delete_items");
      }
    },
  );

  // ─── 12. framer_upsert_items ───────────────────────────────────────
  server.tool(
    "framer_upsert_items",
    "Bulk create or update items in a collection. Provide ID to update existing items, omit for new items.",
    UpsertItemsSchema.shape,
    async (params) => {
      try {
        const { collection_id, items } = UpsertItemsSchema.parse(params);
        await client.addItems(collection_id, items);
        return mcpSuccess({
          message: `${items.length} item(s) created or updated`,
          count: items.length,
        });
      } catch (error) {
        return mcpError(error, "framer_upsert_items");
      }
    },
  );
}
