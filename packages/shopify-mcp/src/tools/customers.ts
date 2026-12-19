/**
 * Customer tools (5): list, get, create, update, delete, addresses
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ShopifyClient } from "../api/client.js";
import {
  ListCustomersSchema,
  GetCustomerSchema,
  CreateCustomerSchema,
  UpdateCustomerSchema,
  DeleteCustomerSchema,
  ListCustomerAddressesSchema,
  CreateCustomerAddressSchema,
} from "../schemas/index.js";

export function registerCustomerTools(server: McpServer, client: ShopifyClient): void {
  // ─── 1. shopify_list_customers ────────────────────────────────────
  server.tool(
    "shopify_list_customers",
    "List customers with filtering, pagination, and field selection. Supports filtering by email, status, and date range.",
    ListCustomersSchema.shape,
    async (params) => {
      try {
        const validated = ListCustomersSchema.parse(params);
        const result = await client.listCustomers(validated);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "shopify_list_customers");
      }
    },
  );

  // ─── 2. shopify_get_customer ──────────────────────────────────────
  server.tool(
    "shopify_get_customer",
    "Get a single customer by ID with optional field selection.",
    GetCustomerSchema.shape,
    async (params) => {
      try {
        const { customer_id } = GetCustomerSchema.parse(params);
        const customer = await client.getCustomer(customer_id);
        return mcpSuccess(customer);
      } catch (error) {
        return mcpError(error, "shopify_get_customer");
      }
    },
  );

  // ─── 3. shopify_create_customer ───────────────────────────────────
  server.tool(
    "shopify_create_customer",
    "Create a new customer with optional addresses and email invite.",
    CreateCustomerSchema.shape,
    async (params) => {
      try {
        const validated = CreateCustomerSchema.parse(params);
        const customer = await client.createCustomer(validated);
        return mcpSuccess({
          ...customer,
          message: `Customer '${customer.email}' created`,
        });
      } catch (error) {
        return mcpError(error, "shopify_create_customer");
      }
    },
  );

  // ─── 4. shopify_update_customer ───────────────────────────────────
  server.tool(
    "shopify_update_customer",
    "Update an existing customer. Supports partial updates including state changes.",
    UpdateCustomerSchema.shape,
    async (params) => {
      try {
        const validated = UpdateCustomerSchema.parse(params);
        const { customer_id, ...data } = validated;
        const customer = await client.updateCustomer(customer_id, data);
        return mcpSuccess({
          ...customer,
          message: `Customer ${customer_id} updated`,
        });
      } catch (error) {
        return mcpError(error, "shopify_update_customer");
      }
    },
  );

  // ─── 5. shopify_delete_customer ───────────────────────────────────
  server.tool("shopify_delete_customer", "Delete a customer by ID.", DeleteCustomerSchema.shape, async (params) => {
    try {
      const { customer_id } = DeleteCustomerSchema.parse(params);
      await client.deleteCustomer(customer_id);
      return mcpSuccess({ message: `Customer ${customer_id} deleted` });
    } catch (error) {
      return mcpError(error, "shopify_delete_customer");
    }
  });

  // ─── 6. shopify_list_customer_addresses ───────────────────────────
  server.tool(
    "shopify_list_customer_addresses",
    "List all addresses for a specific customer.",
    ListCustomerAddressesSchema.shape,
    async (params) => {
      try {
        const { customer_id } = ListCustomerAddressesSchema.parse(params);
        const result = await client.listCustomerAddresses(customer_id);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "shopify_list_customer_addresses");
      }
    },
  );

  // ─── 7. shopify_create_customer_address ───────────────────────────
  server.tool(
    "shopify_create_customer_address",
    "Add a new address to a customer.",
    CreateCustomerAddressSchema.shape,
    async (params) => {
      try {
        const validated = CreateCustomerAddressSchema.parse(params);
        const { customer_id, ...data } = validated;
        const address = await client.createCustomerAddress(customer_id, data);
        return mcpSuccess({
          ...address,
          message: `Address added to customer ${customer_id}`,
        });
      } catch (error) {
        return mcpError(error, "shopify_create_customer_address");
      }
    },
  );
}
