/**
 * E-commerce tools (2): list products, list orders
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { WebflowClient } from "../api/client.js";
import { ListProductsSchema, ListOrdersSchema } from "../schemas/index.js";

export function registerEcommerceTools(server: McpServer, client: WebflowClient): void {
  // ─── 1. webflow_list_products ─────────────────────────────────────
  server.tool(
    "webflow_list_products",
    "List e-commerce products with pagination, locale filtering, and archived status.",
    ListProductsSchema.shape,
    async (params) => {
      try {
        const validated = ListProductsSchema.parse(params);
        const { site_id, ...queryParams } = validated;
        const products = await client.listProducts(site_id, queryParams);
        return mcpSuccess(products);
      } catch (error) {
        return mcpError(error, "webflow_list_products");
      }
    },
  );

  // ─── 2. webflow_list_orders ───────────────────────────────────────
  server.tool(
    "webflow_list_orders",
    "List e-commerce orders with pagination and status filtering.",
    ListOrdersSchema.shape,
    async (params) => {
      try {
        const validated = ListOrdersSchema.parse(params);
        const { site_id, ...queryParams } = validated;
        const orders = await client.listOrders(site_id, queryParams);
        return mcpSuccess(orders);
      } catch (error) {
        return mcpError(error, "webflow_list_orders");
      }
    },
  );
}
