/**
 * Tier/Offers Management tools.
 * Ghost 5.0+ supports membership tiers and offers/promotions.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import { ListTiersSchema, CreateOfferSchema, ListOffersSchema } from "../schemas/index.js";

export function registerTierOfferTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_list_tiers ──────────────────────────────────────────────
  server.tool(
    "ghost_list_tiers",
    "List all membership tiers for the publication. Requires Ghost 5.0+.",
    ListTiersSchema.shape,
    async (p) => {
      try {
        ListTiersSchema.parse(p);
        const result = await client.listTiers();
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_list_tiers");
      }
    },
  );

  // ─── ghost_create_offer ────────────────────────────────────────────
  server.tool(
    "ghost_create_offer",
    "Create a promotional offer for membership tiers (discount percentage, duration). Requires Ghost 5.0+.",
    CreateOfferSchema.shape,
    async (p) => {
      try {
        const v = CreateOfferSchema.parse(p);
        const result = await client.createOffer({
          name: v.name,
          description: v.description,
          discount_percent: v.discount_percent,
          duration_months: v.duration_months,
          active: v.active,
        });
        return mcpSuccess({
          ...result,
          message: `Offer '${v.name}' created`,
        });
      } catch (error) {
        return mcpError(error, "ghost_create_offer");
      }
    },
  );

  // ─── ghost_list_offers ─────────────────────────────────────────────
  server.tool(
    "ghost_list_offers",
    "List all promotional offers for membership tiers. Supports pagination. Requires Ghost 5.0+.",
    ListOffersSchema.shape,
    async (p) => {
      try {
        ListOffersSchema.parse(p);
        const result = await client.listOffers();
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_list_offers");
      }
    },
  );
}
