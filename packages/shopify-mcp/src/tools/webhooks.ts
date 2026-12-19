/**
 * Webhook tools (3): list, create, delete
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ShopifyClient } from "../api/client.js";
import { ListWebhooksSchema, CreateWebhookSchema, DeleteWebhookSchema } from "../schemas/index.js";

export function registerWebhookTools(server: McpServer, client: ShopifyClient): void {
  // ─── 1. shopify_list_webhooks ────────────────────────────────────
  server.tool(
    "shopify_list_webhooks",
    "List all webhooks configured for the store.",
    ListWebhooksSchema.shape,
    async () => {
      try {
        const result = await client.listWebhooks();
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "shopify_list_webhooks");
      }
    },
  );

  // ─── 2. shopify_create_webhook ───────────────────────────────────
  server.tool(
    "shopify_create_webhook",
    "Create a new webhook for real-time notifications on store events.",
    CreateWebhookSchema.shape,
    async (params) => {
      try {
        const validated = CreateWebhookSchema.parse(params);
        const webhook = await client.createWebhook(validated);
        return mcpSuccess({
          ...webhook,
          message: `Webhook for '${validated.topic}' created`,
        });
      } catch (error) {
        return mcpError(error, "shopify_create_webhook");
      }
    },
  );

  // ─── 3. shopify_delete_webhook ───────────────────────────────────
  server.tool("shopify_delete_webhook", "Delete a webhook by ID.", DeleteWebhookSchema.shape, async (params) => {
    try {
      const { webhook_id } = DeleteWebhookSchema.parse(params);
      await client.deleteWebhook(webhook_id);
      return mcpSuccess({ message: `Webhook ${webhook_id} deleted` });
    } catch (error) {
      return mcpError(error, "shopify_delete_webhook");
    }
  });
}
