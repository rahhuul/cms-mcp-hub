/**
 * Multi-Package Shipping tools.
 * Available in WooCommerce 10.5+.
 * Allows splitting an order into multiple packages with separate tracking.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { WooClient } from "../api/client.js";
import {
  CreateMultiPackageShippingSchema,
  GetMultiPackageShippingSchema,
  UpdateMultiPackageShippingSchema,
} from "../schemas/index.js";

export function registerMultiPackageShippingTools(server: McpServer, client: WooClient): void {
  // ─── woo_create_multi_package_shipping ──────────────────────────────
  server.tool(
    "woo_create_multi_package_shipping",
    "Create multi-package shipping for an order. Allows splitting an order into multiple packages with separate tracking numbers and providers. Requires WC 10.5+.",
    CreateMultiPackageShippingSchema.shape,
    async (p) => {
      try {
        const v = CreateMultiPackageShippingSchema.parse(p);
        const shipping = await client.createMultiPackageShipping(v.order_id, v.packages);
        return mcpSuccess({
          ...shipping,
          message: `Multi-package shipping created for order ${v.order_id}`,
        });
      } catch (error) {
        return mcpError(error, "woo_create_multi_package_shipping");
      }
    },
  );

  // ─── woo_get_multi_package_shipping ─────────────────────────────────
  server.tool(
    "woo_get_multi_package_shipping",
    "Get multi-package shipping details for an order. Returns packages with tracking info and items. Requires WC 10.5+.",
    GetMultiPackageShippingSchema.shape,
    async (p) => {
      try {
        const v = GetMultiPackageShippingSchema.parse(p);
        const shipping = await client.getMultiPackageShipping(v.order_id);
        return mcpSuccess(shipping);
      } catch (error) {
        return mcpError(error, "woo_get_multi_package_shipping");
      }
    },
  );

  // ─── woo_update_multi_package_shipping ──────────────────────────────
  server.tool(
    "woo_update_multi_package_shipping",
    "Update multi-package shipping for an order. Can update tracking numbers, providers, and item assignments. Requires WC 10.5+.",
    UpdateMultiPackageShippingSchema.shape,
    async (p) => {
      try {
        const v = UpdateMultiPackageShippingSchema.parse(p);
        const shipping = await client.updateMultiPackageShipping(v.order_id, v.packages);
        return mcpSuccess({
          ...shipping,
          message: `Multi-package shipping updated for order ${v.order_id}`,
        });
      } catch (error) {
        return mcpError(error, "woo_update_multi_package_shipping");
      }
    },
  );
}