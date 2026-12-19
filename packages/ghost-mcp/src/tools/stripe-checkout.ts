/**
 * Stripe Checkout Customization tools.
 * Ghost 6.0+ supports customizing Stripe checkout for membership tiers.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import { GetStripeCheckoutCustomizationSchema, UpdateStripeCheckoutCustomizationSchema } from "../schemas/index.js";

export function registerStripeCheckoutTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_get_stripe_checkout_customization ───────────────────────
  server.tool(
    "ghost_get_stripe_checkout_customization",
    "Get Stripe checkout customization for a tier. Requires Ghost 6.0+.",
    GetStripeCheckoutCustomizationSchema.shape,
    async (p) => {
      try {
        const v = GetStripeCheckoutCustomizationSchema.parse(p);
        const result = await client.getStripeCheckoutCustomization(v.tier_id);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_get_stripe_checkout_customization");
      }
    },
  );

  // ─── ghost_update_stripe_checkout_customization ────────────────────
  server.tool(
    "ghost_update_stripe_checkout_customization",
    "Update Stripe checkout customization for a tier (custom fields, success/cancel URLs). Requires Ghost 6.0+.",
    UpdateStripeCheckoutCustomizationSchema.shape,
    async (p) => {
      try {
        const v = UpdateStripeCheckoutCustomizationSchema.parse(p);
        const result = await client.updateStripeCheckoutCustomization(v.tier_id, {
          custom_fields: v.custom_fields,
          success_url: v.success_url,
          cancel_url: v.cancel_url,
        });
        return mcpSuccess({
          ...result,
          message: `Stripe checkout customization updated for tier ${v.tier_id}`,
        });
      } catch (error) {
        return mcpError(error, "ghost_update_stripe_checkout_customization");
      }
    },
  );
}
