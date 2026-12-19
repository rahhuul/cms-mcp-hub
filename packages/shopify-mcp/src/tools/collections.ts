/**
 * Collection tools (6): custom collections CRUD, smart collections list
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ShopifyClient } from "../api/client.js";
import {
  ListCollectionsSchema,
  GetCollectionSchema,
  CreateCollectionSchema,
  UpdateCollectionSchema,
  DeleteCollectionSchema,
  ListSmartCollectionsSchema,
  CreateSmartCollectionSchema,
  UpdateSmartCollectionSchema,
} from "../schemas/index.js";

export function registerCollectionTools(server: McpServer, client: ShopifyClient): void {
  // ─── 1. shopify_list_collections ──────────────────────────────────
  server.tool(
    "shopify_list_collections",
    "List custom collections with pagination and field selection.",
    ListCollectionsSchema.shape,
    async (params) => {
      try {
        const validated = ListCollectionsSchema.parse(params);
        const result = await client.listCollections(validated);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "shopify_list_collections");
      }
    },
  );

  // ─── 2. shopify_get_collection ────────────────────────────────────
  server.tool(
    "shopify_get_collection",
    "Get a specific custom collection by ID.",
    GetCollectionSchema.shape,
    async (params) => {
      try {
        const { collection_id } = GetCollectionSchema.parse(params);
        const collection = await client.getCollection(collection_id);
        return mcpSuccess(collection);
      } catch (error) {
        return mcpError(error, "shopify_get_collection");
      }
    },
  );

  // ─── 3. shopify_create_collection ─────────────────────────────────
  server.tool(
    "shopify_create_collection",
    "Create a new custom collection.",
    CreateCollectionSchema.shape,
    async (params) => {
      try {
        const validated = CreateCollectionSchema.parse(params);
        const collection = await client.createCollection(validated);
        return mcpSuccess({
          ...collection,
          message: `Collection '${collection.title}' created`,
        });
      } catch (error) {
        return mcpError(error, "shopify_create_collection");
      }
    },
  );

  // ─── 4. shopify_update_collection ─────────────────────────────────
  server.tool(
    "shopify_update_collection",
    "Update an existing custom collection.",
    UpdateCollectionSchema.shape,
    async (params) => {
      try {
        const validated = UpdateCollectionSchema.parse(params);
        const { collection_id, ...data } = validated;
        const collection = await client.updateCollection(collection_id, data);
        return mcpSuccess({
          ...collection,
          message: `Collection ${collection_id} updated`,
        });
      } catch (error) {
        return mcpError(error, "shopify_update_collection");
      }
    },
  );

  // ─── 5. shopify_delete_collection ─────────────────────────────────
  server.tool(
    "shopify_delete_collection",
    "Delete a custom collection by ID.",
    DeleteCollectionSchema.shape,
    async (params) => {
      try {
        const { collection_id } = DeleteCollectionSchema.parse(params);
        await client.deleteCollection(collection_id);
        return mcpSuccess({ message: `Collection ${collection_id} deleted` });
      } catch (error) {
        return mcpError(error, "shopify_delete_collection");
      }
    },
  );

  // ─── 6. shopify_list_smart_collections ────────────────────────────
  server.tool(
    "shopify_list_smart_collections",
    "List smart collections with pagination and field selection.",
    ListSmartCollectionsSchema.shape,
    async (params) => {
      try {
        const validated = ListSmartCollectionsSchema.parse(params);
        const result = await client.listSmartCollections(validated);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "shopify_list_smart_collections");
      }
    },
  );

  // ─── 7. shopify_create_smart_collection ───────────────────────────
  server.tool(
    "shopify_create_smart_collection",
    "Create a new smart collection with rules.",
    CreateSmartCollectionSchema.shape,
    async (params) => {
      try {
        const validated = CreateSmartCollectionSchema.parse(params);
        const collection = await client.createSmartCollection(validated);
        return mcpSuccess({
          ...collection,
          message: `Smart collection '${collection.title}' created`,
        });
      } catch (error) {
        return mcpError(error, "shopify_create_smart_collection");
      }
    },
  );

  // ─── 8. shopify_update_smart_collection ───────────────────────────
  server.tool(
    "shopify_update_smart_collection",
    "Update an existing smart collection.",
    UpdateSmartCollectionSchema.shape,
    async (params) => {
      try {
        const validated = UpdateSmartCollectionSchema.parse(params);
        const { smart_collection_id, ...data } = validated;
        const collection = await client.updateSmartCollection(smart_collection_id, data);
        return mcpSuccess({
          ...collection,
          message: `Smart collection ${smart_collection_id} updated`,
        });
      } catch (error) {
        return mcpError(error, "shopify_update_smart_collection");
      }
    },
  );
}
