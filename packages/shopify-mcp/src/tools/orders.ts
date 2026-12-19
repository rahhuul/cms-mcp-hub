/**
 * Order tools (8): list, get, update, cancel, close, open, fulfillments
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ShopifyClient } from "../api/client.js";
import {
  ListOrdersSchema,
  GetOrderSchema,
  UpdateOrderSchema,
  CancelOrderSchema,
  CloseOrderSchema,
  OpenOrderSchema,
  ListFulfillmentsSchema,
  CreateFulfillmentSchema,
} from "../schemas/index.js";

export function registerOrderTools(server: McpServer, client: ShopifyClient): void {
  // ─── 1. shopify_list_orders ──────────────────────────────────────
  server.tool(
    "shopify_list_orders",
    "List orders with filtering by status, financial status, fulfillment status, and date range.",
    ListOrdersSchema.shape,
    async (params) => {
      try {
        const validated = ListOrdersSchema.parse(params);
        const result = await client.listOrders(validated);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "shopify_list_orders");
      }
    },
  );

  // ─── 2. shopify_get_order ────────────────────────────────────────
  server.tool(
    "shopify_get_order",
    "Get a single order by ID with optional field selection.",
    GetOrderSchema.shape,
    async (params) => {
      try {
        const { order_id } = GetOrderSchema.parse(params);
        const order = await client.getOrder(order_id);
        return mcpSuccess(order);
      } catch (error) {
        return mcpError(error, "shopify_get_order");
      }
    },
  );

  // ─── 3. shopify_update_order ─────────────────────────────────────
  server.tool(
    "shopify_update_order",
    "Update an existing order. Supports partial updates to notes, tags, addresses, and customer info.",
    UpdateOrderSchema.shape,
    async (params) => {
      try {
        const validated = UpdateOrderSchema.parse(params);
        const { order_id, ...data } = validated;
        const order = await client.updateOrder(order_id, data);
        return mcpSuccess({
          ...order,
          message: `Order ${order_id} updated`,
        });
      } catch (error) {
        return mcpError(error, "shopify_update_order");
      }
    },
  );

  // ─── 4. shopify_cancel_order ─────────────────────────────────────
  server.tool(
    "shopify_cancel_order",
    "Cancel an order with optional reason, refund, and restock options.",
    CancelOrderSchema.shape,
    async (params) => {
      try {
        const validated = CancelOrderSchema.parse(params);
        const { order_id, ...cancelParams } = validated;
        const order = await client.cancelOrder(order_id, cancelParams);
        return mcpSuccess({
          ...order,
          message: `Order ${order_id} cancelled`,
        });
      } catch (error) {
        return mcpError(error, "shopify_cancel_order");
      }
    },
  );

  // ─── 5. shopify_close_order ──────────────────────────────────────
  server.tool("shopify_close_order", "Close an order (marks as completed).", CloseOrderSchema.shape, async (params) => {
    try {
      const { order_id } = CloseOrderSchema.parse(params);
      const order = await client.closeOrder(order_id);
      return mcpSuccess({
        ...order,
        message: `Order ${order_id} closed`,
      });
    } catch (error) {
      return mcpError(error, "shopify_close_order");
    }
  });

  // ─── 6. shopify_open_order ───────────────────────────────────────
  server.tool("shopify_open_order", "Re-open a closed order.", OpenOrderSchema.shape, async (params) => {
    try {
      const { order_id } = OpenOrderSchema.parse(params);
      const order = await client.openOrder(order_id);
      return mcpSuccess({
        ...order,
        message: `Order ${order_id} re-opened`,
      });
    } catch (error) {
      return mcpError(error, "shopify_open_order");
    }
  });

  // ─── 7. shopify_list_fulfillments ────────────────────────────────
  server.tool(
    "shopify_list_fulfillments",
    "List all fulfillments for a specific order.",
    ListFulfillmentsSchema.shape,
    async (params) => {
      try {
        const { order_id } = ListFulfillmentsSchema.parse(params);
        const result = await client.listFulfillments(order_id);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "shopify_list_fulfillments");
      }
    },
  );

  // ─── 8. shopify_create_fulfillment ───────────────────────────────
  server.tool(
    "shopify_create_fulfillment",
    "Create a fulfillment for an order. Supports tracking info and partial fulfillments.",
    CreateFulfillmentSchema.shape,
    async (params) => {
      try {
        const validated = CreateFulfillmentSchema.parse(params);
        const { order_id, ...data } = validated;
        const fulfillment = await client.createFulfillment(order_id, data);
        return mcpSuccess({
          ...fulfillment,
          message: `Fulfillment created for order ${order_id}`,
        });
      } catch (error) {
        return mcpError(error, "shopify_create_fulfillment");
      }
    },
  );
}
