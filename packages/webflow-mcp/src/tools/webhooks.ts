/**
 * Webhooks tools (3): list, create, delete
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { WebflowClient } from "../api/client.js";
import { ListWebhooksSchema, CreateWebhookSchema, DeleteWebhookSchema } from "../schemas/index.js";

export function registerWebhookTools(server: McpServer, client: WebflowClient): void {
  // ─── 1. webflow_list_webhooks ─────────────────────────────────────
  server.tool(
    "webflow_list_webhooks",
    "List all webhooks for a site with their triggers and configuration.",
    ListWebhooksSchema.shape,
    async (params) => {
      try {
        const { site_id } = ListWebhooksSchema.parse(params);
        const webhooks = await client.listWebhooks(site_id);
        return mcpSuccess(webhooks);
      } catch (error) {
        return mcpError(error, "webflow_list_webhooks");
      }
    },
  );

  // ─── 2. webflow_create_webhook ────────────────────────────────────
  server.tool(
    "webflow_create_webhook",
    "Create a new webhook for real-time notifications on CMS events.",
    CreateWebhookSchema.shape,
    async (params) => {
      try {
        const validated = CreateWebhookSchema.parse(params);
        const { site_id, ...data } = validated;
        const webhook = await client.createWebhook(site_id, data);
        return mcpSuccess({
          ...webhook,
          message: `Webhook for '${data.trigger_type}' created`,
        });
      } catch (error) {
        return mcpError(error, "webflow_create_webhook");
      }
    },
  );

  // ─── 3. webflow_delete_webhook ────────────────────────────────────
  server.tool("webflow_delete_webhook", "Delete a webhook by ID.", DeleteWebhookSchema.shape, async (params) => {
    try {
      const { site_id, webhook_id } = DeleteWebhookSchema.parse(params);
      await client.deleteWebhook(site_id, webhook_id);
      return mcpSuccess({ message: `Webhook ${webhook_id} deleted` });
    } catch (error) {
      return mcpError(error, "webflow_delete_webhook");
    }
  });
}
