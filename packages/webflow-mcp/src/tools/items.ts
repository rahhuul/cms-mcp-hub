/**
 * Collection Items tools (14): staged CRUD, live CRUD, publish, unpublish
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { WebflowClient } from "../api/client.js";
import {
  ListItemsSchema,
  GetItemSchema,
  CreateItemsSchema,
  UpdateItemsSchema,
  DeleteItemsSchema,
  PublishItemsSchema,
  ListLiveItemsSchema,
  GetLiveItemSchema,
  CreateLiveItemsSchema,
  UpdateLiveItemsSchema,
  UnpublishItemsSchema,
} from "../schemas/index.js";

export function registerItemTools(server: McpServer, client: WebflowClient): void {
  // ─── Staged Items ──────────────────────────────────────────────────

  // ─── 1. webflow_list_items ────────────────────────────────────────
  server.tool(
    "webflow_list_items",
    "List staged CMS items in a collection with pagination, locale filtering, and archived status.",
    ListItemsSchema.shape,
    async (params) => {
      try {
        const validated = ListItemsSchema.parse(params);
        const { site_id, collection_id, ...queryParams } = validated;
        const result = await client.listItems(site_id, collection_id, queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "webflow_list_items");
      }
    },
  );

  // ─── 2. webflow_get_item ──────────────────────────────────────────
  server.tool(
    "webflow_get_item",
    "Get a specific staged CMS item by ID with optional locale.",
    GetItemSchema.shape,
    async (params) => {
      try {
        const { site_id, collection_id, item_id, ...queryParams } = GetItemSchema.parse(params);
        const item = await client.getItem(site_id, collection_id, item_id, queryParams.locale_id);
        return mcpSuccess(item);
      } catch (error) {
        return mcpError(error, "webflow_get_item");
      }
    },
  );

  // ─── 3. webflow_create_items ──────────────────────────────────────
  server.tool(
    "webflow_create_items",
    "Create one or more staged CMS items. Supports multi-locale creation and bulk operations (max 100 items per request).",
    CreateItemsSchema.shape,
    async (params) => {
      try {
        const validated = CreateItemsSchema.parse(params);
        const { site_id, collection_id, items, skip_invalid_files } = validated;
        const result = await client.createItems(site_id, collection_id, items, skip_invalid_files);
        return mcpSuccess({
          ...result,
          message: `${result.items.length} staged item(s) created`,
        });
      } catch (error) {
        return mcpError(error, "webflow_create_items");
      }
    },
  );

  // ─── 4. webflow_update_items ──────────────────────────────────────
  server.tool(
    "webflow_update_items",
    "Update one or more staged CMS items. Supports bulk updates with locale targeting.",
    UpdateItemsSchema.shape,
    async (params) => {
      try {
        const validated = UpdateItemsSchema.parse(params);
        const { site_id, collection_id, items } = validated;
        const result = await client.updateItems(site_id, collection_id, items);
        return mcpSuccess({
          ...result,
          message: `${result.items.length} staged item(s) updated`,
        });
      } catch (error) {
        return mcpError(error, "webflow_update_items");
      }
    },
  );

  // ─── 5. webflow_delete_items ──────────────────────────────────────
  server.tool(
    "webflow_delete_items",
    "Delete one or more staged CMS items. Supports bulk deletion with locale targeting.",
    DeleteItemsSchema.shape,
    async (params) => {
      try {
        const validated = DeleteItemsSchema.parse(params);
        const { site_id, collection_id, items } = validated;
        await client.deleteItems(site_id, collection_id, items);
        return mcpSuccess({ message: `${items.length} staged item(s) deleted` });
      } catch (error) {
        return mcpError(error, "webflow_delete_items");
      }
    },
  );

  // ─── 6. webflow_publish_items ─────────────────────────────────────
  server.tool(
    "webflow_publish_items",
    "Publish staged CMS items to make them live on the site. Supports locale-specific publishing.",
    PublishItemsSchema.shape,
    async (params) => {
      try {
        const validated = PublishItemsSchema.parse(params);
        const { site_id, collection_id, item_ids, cms_locale_ids } = validated;
        const result = await client.publishItems(site_id, collection_id, {
          itemIds: item_ids,
          cmsLocaleIds: cms_locale_ids,
        });
        return mcpSuccess({
          ...result,
          message: `${item_ids.length} item(s) published${cms_locale_ids ? ` in ${cms_locale_ids.length} locale(s)` : ""}`,
        });
      } catch (error) {
        return mcpError(error, "webflow_publish_items");
      }
    },
  );

  // ─── Live Items ────────────────────────────────────────────────────

  // ─── 7. webflow_list_live_items ───────────────────────────────────
  server.tool(
    "webflow_list_live_items",
    "List live (published) CMS items in a collection with pagination and locale filtering.",
    ListLiveItemsSchema.shape,
    async (params) => {
      try {
        const validated = ListLiveItemsSchema.parse(params);
        const { site_id, collection_id, ...queryParams } = validated;
        const result = await client.listLiveItems(site_id, collection_id, queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "webflow_list_live_items");
      }
    },
  );

  // ─── 8. webflow_get_live_item ─────────────────────────────────────
  server.tool(
    "webflow_get_live_item",
    "Get a specific live CMS item by ID with optional locale.",
    GetLiveItemSchema.shape,
    async (params) => {
      try {
        const { site_id, collection_id, item_id, ...queryParams } = GetLiveItemSchema.parse(params);
        const item = await client.getLiveItem(site_id, collection_id, item_id, queryParams.locale_id);
        return mcpSuccess(item);
      } catch (error) {
        return mcpError(error, "webflow_get_live_item");
      }
    },
  );

  // ─── 9. webflow_create_live_items ─────────────────────────────────
  server.tool(
    "webflow_create_live_items",
    "Create live CMS items directly (bypassing staged). Use for immediate publishing.",
    CreateLiveItemsSchema.shape,
    async (params) => {
      try {
        const validated = CreateLiveItemsSchema.parse(params);
        const { site_id, collection_id, items } = validated;
        const result = await client.createLiveItems(site_id, collection_id, items);
        return mcpSuccess({
          ...result,
          message: `${result.items.length} live item(s) created`,
        });
      } catch (error) {
        return mcpError(error, "webflow_create_live_items");
      }
    },
  );

  // ─── 10. webflow_update_live_items ────────────────────────────────
  server.tool(
    "webflow_update_live_items",
    "Update one or more live CMS items. Supports locale-specific updates.",
    UpdateLiveItemsSchema.shape,
    async (params) => {
      try {
        const validated = UpdateLiveItemsSchema.parse(params);
        const { site_id, collection_id, items } = validated;
        const result = await client.updateLiveItems(site_id, collection_id, items);
        return mcpSuccess({
          ...result,
          message: `${result.items.length} live item(s) updated`,
        });
      } catch (error) {
        return mcpError(error, "webflow_update_live_items");
      }
    },
  );

  // ─── 11. webflow_unpublish_items ──────────────────────────────────
  server.tool(
    "webflow_unpublish_items",
    "Unpublish live CMS items (move back to staged). Removes items from the live site.",
    UnpublishItemsSchema.shape,
    async (params) => {
      try {
        const validated = UnpublishItemsSchema.parse(params);
        const { site_id, collection_id, item_ids, cms_locale_ids } = validated;
        const result = await client.unpublishItems(site_id, collection_id, {
          itemIds: item_ids,
          cmsLocaleIds: cms_locale_ids,
        });
        return mcpSuccess({
          ...result,
          message: `${item_ids.length} item(s) unpublished`,
        });
      } catch (error) {
        return mcpError(error, "webflow_unpublish_items");
      }
    },
  );
}
