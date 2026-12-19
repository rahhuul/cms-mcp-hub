/**
 * Retention Offers tools.
 * Ghost 6.0+ supports retention offers for membership tiers.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import { ListRetentionOffersSchema, CreateRetentionOfferSchema, GetRetentionOfferSchema } from "../schemas/index.js";

export function registerRetentionOfferTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_list_retention_offers ───────────────────────────────────
  server.tool(
    "ghost_list_retention_offers",
    "List all retention offers for membership tiers. Requires Ghost 6.0+.",
    ListRetentionOffersSchema.shape,
    async (p) => {
      try {
        ListRetentionOffersSchema.parse(p);
        const result = await client.listRetentionOffers();
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_list_retention_offers");
      }
    },
  );

  // ─── ghost_create_retention_offer ──────────────────────────────────
  server.tool(
    "ghost_create_retention_offer",
    "Create a retention offer for membership tiers (discount, duration). Requires Ghost 6.0+.",
    CreateRetentionOfferSchema.shape,
    async (p) => {
      try {
        const v = CreateRetentionOfferSchema.parse(p);
        const result = await client.createRetentionOffer({
          name: v.name,
          description: v.description,
          discount_percent: v.discount_percent,
          duration_months: v.duration_months,
          active: v.active,
        });
        return mcpSuccess({
          ...result,
          message: `Retention offer '${v.name}' created`,
        });
      } catch (error) {
        return mcpError(error, "ghost_create_retention_offer");
      }
    },
  );

  // ─── ghost_get_retention_offer ─────────────────────────────────────
  server.tool(
    "ghost_get_retention_offer",
    "Get a specific retention offer by ID. Requires Ghost 6.0+.",
    GetRetentionOfferSchema.shape,
    async (p) => {
      try {
        const v = GetRetentionOfferSchema.parse(p);
        const result = await client.getRetentionOffer(v.offer_id);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_get_retention_offer");
      }
    },
  );
}
