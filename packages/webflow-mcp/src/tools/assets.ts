/**
 * Assets tools (3): list assets, get asset, list folders
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { WebflowClient } from "../api/client.js";
import { ListAssetsSchema, GetAssetSchema, ListAssetFoldersSchema } from "../schemas/index.js";

export function registerAssetTools(server: McpServer, client: WebflowClient): void {
  // ─── 1. webflow_list_assets ───────────────────────────────────────
  server.tool(
    "webflow_list_assets",
    "List assets from the Media Library with pagination and optional folder filtering.",
    ListAssetsSchema.shape,
    async (params) => {
      try {
        const validated = ListAssetsSchema.parse(params);
        const { site_id, ...queryParams } = validated;
        const assets = await client.listAssets(site_id, queryParams);
        return mcpSuccess(assets);
      } catch (error) {
        return mcpError(error, "webflow_list_assets");
      }
    },
  );

  // ─── 2. webflow_get_asset ─────────────────────────────────────────
  server.tool(
    "webflow_get_asset",
    "Get a specific asset from the Media Library by ID.",
    GetAssetSchema.shape,
    async (params) => {
      try {
        const { site_id, asset_id } = GetAssetSchema.parse(params);
        const asset = await client.getAsset(site_id, asset_id);
        return mcpSuccess(asset);
      } catch (error) {
        return mcpError(error, "webflow_get_asset");
      }
    },
  );

  // ─── 3. webflow_list_asset_folders ────────────────────────────────
  server.tool(
    "webflow_list_asset_folders",
    "List all asset folders in the Media Library for a site.",
    ListAssetFoldersSchema.shape,
    async (params) => {
      try {
        const { site_id } = ListAssetFoldersSchema.parse(params);
        const folders = await client.listAssetFolders(site_id);
        return mcpSuccess(folders);
      } catch (error) {
        return mcpError(error, "webflow_list_asset_folders");
      }
    },
  );
}
