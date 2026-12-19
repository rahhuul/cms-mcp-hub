/**
 * Asset tools (9): list, get, create, update, delete, process, publish, unpublish, archive
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ContentfulClient } from "../api/client.js";
import {
  ListAssetsSchema,
  GetAssetSchema,
  CreateAssetSchema,
  UpdateAssetSchema,
  DeleteAssetSchema,
  ProcessAssetSchema,
  PublishAssetSchema,
  UnpublishAssetSchema,
  ArchiveAssetSchema,
  UnarchiveAssetSchema,
} from "../schemas/index.js";

export function registerAssetTools(server: McpServer, client: ContentfulClient): void {
  // ─── 1. contentful_list_assets ────────────────────────────────────
  server.tool(
    "contentful_list_assets",
    "List assets with pagination, locale support, and filtering by IDs.",
    ListAssetsSchema.shape,
    async (params) => {
      try {
        const validated = ListAssetsSchema.parse(params);
        const assets = await client.listAssets(validated);
        return mcpSuccess(assets);
      } catch (error) {
        return mcpError(error, "contentful_list_assets");
      }
    },
  );

  // ─── 2. contentful_get_asset ──────────────────────────────────────
  server.tool(
    "contentful_get_asset",
    "Get a specific asset by ID with all locales.",
    GetAssetSchema.shape,
    async (params) => {
      try {
        const { asset_id } = GetAssetSchema.parse(params);
        const asset = await client.getAsset(asset_id);
        return mcpSuccess(asset);
      } catch (error) {
        return mcpError(error, "contentful_get_asset");
      }
    },
  );

  // ─── 3. contentful_create_asset ────────────────────────────────────
  server.tool(
    "contentful_create_asset",
    "Create a new asset with optional file upload. Requires separate processing and publishing.",
    CreateAssetSchema.shape,
    async (params) => {
      try {
        const validated = CreateAssetSchema.parse(params);
        const { asset_id, title, file } = validated;
        const asset = await client.createAsset(asset_id, { title, file });
        return mcpSuccess({
          ...asset,
          message: `Asset created with ID '${asset_id}'`,
        });
      } catch (error) {
        return mcpError(error, "contentful_create_asset");
      }
    },
  );

  // ─── 4. contentful_update_asset ────────────────────────────────────
  server.tool(
    "contentful_update_asset",
    "Update an existing asset's metadata or file. Supports partial updates.",
    UpdateAssetSchema.shape,
    async (params) => {
      try {
        const validated = UpdateAssetSchema.parse(params);
        const { asset_id, ...fields } = validated;
        const asset = await client.updateAsset(asset_id, fields);
        return mcpSuccess({
          ...asset,
          message: `Asset ${asset_id} updated`,
        });
      } catch (error) {
        return mcpError(error, "contentful_update_asset");
      }
    },
  );

  // ─── 5. contentful_delete_asset ────────────────────────────────────
  server.tool(
    "contentful_delete_asset",
    "Delete an asset by ID. The asset must be unpublished first.",
    DeleteAssetSchema.shape,
    async (params) => {
      try {
        const { asset_id } = DeleteAssetSchema.parse(params);
        await client.deleteAsset(asset_id);
        return mcpSuccess({ message: `Asset ${asset_id} deleted` });
      } catch (error) {
        return mcpError(error, "contentful_delete_asset");
      }
    },
  );

  // ─── 5. contentful_process_asset ───────────────────────────────────
  server.tool(
    "contentful_process_asset",
    "Process an asset to fetch and store the file from the upload URL. Required before publishing.",
    ProcessAssetSchema.shape,
    async (params) => {
      try {
        const validated = ProcessAssetSchema.parse(params);
        const { asset_id, locale } = validated;
        const asset = await client.processAsset(asset_id, locale);
        return mcpSuccess({
          ...asset,
          message: `Asset ${asset_id} processed`,
        });
      } catch (error) {
        return mcpError(error, "contentful_process_asset");
      }
    },
  );

  // ─── 6. contentful_publish_asset ───────────────────────────────────
  server.tool(
    "contentful_publish_asset",
    "Publish an asset to make it available via the Content Delivery API and Images API.",
    PublishAssetSchema.shape,
    async (params) => {
      try {
        const { asset_id } = PublishAssetSchema.parse(params);
        const asset = await client.publishAsset(asset_id);
        return mcpSuccess({
          ...asset,
          message: `Asset ${asset_id} published`,
        });
      } catch (error) {
        return mcpError(error, "contentful_publish_asset");
      }
    },
  );

  // ─── 7. contentful_unpublish_asset ─────────────────────────────────
  server.tool(
    "contentful_unpublish_asset",
    "Unpublish an asset to move it back to draft state.",
    UnpublishAssetSchema.shape,
    async (params) => {
      try {
        const { asset_id } = UnpublishAssetSchema.parse(params);
        const asset = await client.unpublishAsset(asset_id);
        return mcpSuccess({
          ...asset,
          message: `Asset ${asset_id} unpublished`,
        });
      } catch (error) {
        return mcpError(error, "contentful_unpublish_asset");
      }
    },
  );

  // ─── 8. contentful_archive_asset ───────────────────────────────────
  server.tool(
    "contentful_archive_asset",
    "Archive an asset (must be unpublished first).",
    ArchiveAssetSchema.shape,
    async (params) => {
      try {
        const { asset_id } = ArchiveAssetSchema.parse(params);
        const asset = await client.archiveAsset(asset_id);
        return mcpSuccess({
          ...asset,
          message: `Asset ${asset_id} archived`,
        });
      } catch (error) {
        return mcpError(error, "contentful_archive_asset");
      }
    },
  );

  // ─── 9. contentful_unarchive_asset ─────────────────────────────────
  server.tool(
    "contentful_unarchive_asset",
    "Unarchive an asset to restore it to draft state.",
    UnarchiveAssetSchema.shape,
    async (params) => {
      try {
        const { asset_id } = UnarchiveAssetSchema.parse(params);
        const asset = await client.unarchiveAsset(asset_id);
        return mcpSuccess({
          ...asset,
          message: `Asset ${asset_id} unarchived`,
        });
      } catch (error) {
        return mcpError(error, "contentful_unarchive_asset");
      }
    },
  );
}
