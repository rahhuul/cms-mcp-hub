/**
 * Inventory tools (4): list levels, adjust, set, locations
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ShopifyClient } from "../api/client.js";
import {
  ListInventoryLevelsSchema,
  AdjustInventoryLevelSchema,
  SetInventoryLevelSchema,
  ListLocationsSchema,
} from "../schemas/index.js";

export function registerInventoryTools(server: McpServer, client: ShopifyClient): void {
  // ─── 1. shopify_list_inventory_levels ────────────────────────────
  server.tool(
    "shopify_list_inventory_levels",
    "List inventory levels across locations. Supports filtering by location and inventory item IDs.",
    ListInventoryLevelsSchema.shape,
    async (params) => {
      try {
        const validated = ListInventoryLevelsSchema.parse(params);
        const result = await client.listInventoryLevels(validated);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "shopify_list_inventory_levels");
      }
    },
  );

  // ─── 2. shopify_adjust_inventory_level ───────────────────────────
  server.tool(
    "shopify_adjust_inventory_level",
    "Adjust inventory level at a location by a relative amount (positive or negative).",
    AdjustInventoryLevelSchema.shape,
    async (params) => {
      try {
        const validated = AdjustInventoryLevelSchema.parse(params);
        const { location_id, inventory_item_id, available_adjustment } = validated;
        const result = await client.adjustInventoryLevel(location_id, inventory_item_id, available_adjustment);
        return mcpSuccess({
          ...result,
          message: `Inventory adjusted by ${available_adjustment} at location ${location_id}`,
        });
      } catch (error) {
        return mcpError(error, "shopify_adjust_inventory_level");
      }
    },
  );

  // ─── 3. shopify_set_inventory_level ──────────────────────────────
  server.tool(
    "shopify_set_inventory_level",
    "Set the absolute available quantity for an inventory item at a location.",
    SetInventoryLevelSchema.shape,
    async (params) => {
      try {
        const validated = SetInventoryLevelSchema.parse(params);
        const { location_id, inventory_item_id, available } = validated;
        const result = await client.setInventoryLevel(location_id, inventory_item_id, available);
        return mcpSuccess({
          ...result,
          message: `Inventory set to ${available} at location ${location_id}`,
        });
      } catch (error) {
        return mcpError(error, "shopify_set_inventory_level");
      }
    },
  );

  // ─── 4. shopify_list_locations ────────────────────────────────────
  server.tool(
    "shopify_list_locations",
    "List all store locations with their details and activation status.",
    ListLocationsSchema.shape,
    async () => {
      try {
        const result = await client.listLocations();
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "shopify_list_locations");
      }
    },
  );
}
