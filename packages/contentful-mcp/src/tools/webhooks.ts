/**
 * Webhook tools (4): list, get, create, update, delete
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ContentfulClient } from "../api/client.js";
import {
  ListWebhooksSchema,
  GetWebhookSchema,
  CreateWebhookSchema,
  UpdateWebhookSchema,
  DeleteWebhookSchema,
} from "../schemas/index.js";

export function registerWebhookTools(server: McpServer, client: ContentfulClient): void {
  // ─── 1. contentful_list_webhooks ──────────────────────────────────
  server.tool(
    "contentful_list_webhooks",
    "List all webhooks configured for the space.",
    ListWebhooksSchema.shape,
    async () => {
      try {
        const webhooks = await client.listWebhooks();
        return mcpSuccess(webhooks);
      } catch (error) {
        return mcpError(error, "contentful_list_webhooks");
      }
    },
  );

  // ─── 2. contentful_get_webhook ────────────────────────────────────
  server.tool(
    "contentful_get_webhook",
    "Get a specific webhook by ID with its configuration.",
    GetWebhookSchema.shape,
    async (params) => {
      try {
        const { webhook_id } = GetWebhookSchema.parse(params);
        const webhook = await client.getWebhook(webhook_id);
        return mcpSuccess(webhook);
      } catch (error) {
        return mcpError(error, "contentful_get_webhook");
      }
    },
  );

  // ─── 3. contentful_create_webhook ─────────────────────────────────
  server.tool(
    "contentful_create_webhook",
    "Create a new webhook for real-time notifications on content changes. Supports topics, filters, and custom headers.",
    CreateWebhookSchema.shape,
    async (params) => {
      try {
        const validated = CreateWebhookSchema.parse(params);
        const webhook = await client.createWebhook(validated);
        return mcpSuccess({
          ...webhook,
          message: `Webhook '${validated.name}' created for topics: ${validated.topics.join(", ")}`,
        });
      } catch (error) {
        return mcpError(error, "contentful_create_webhook");
      }
    },
  );

  // ─── 4. contentful_update_webhook ─────────────────────────────────
  server.tool(
    "contentful_update_webhook",
    "Update an existing webhook's configuration.",
    UpdateWebhookSchema.shape,
    async (params) => {
      try {
        const validated = UpdateWebhookSchema.parse(params);
        const { webhook_id, ...data } = validated;
        const webhook = await client.updateWebhook(webhook_id, data);
        return mcpSuccess({
          ...webhook,
          message: `Webhook ${webhook_id} updated`,
        });
      } catch (error) {
        return mcpError(error, "contentful_update_webhook");
      }
    },
  );

  // ─── 5. contentful_delete_webhook ─────────────────────────────────
  server.tool("contentful_delete_webhook", "Delete a webhook by ID.", DeleteWebhookSchema.shape, async (params) => {
    try {
      const { webhook_id } = DeleteWebhookSchema.parse(params);
      await client.deleteWebhook(webhook_id);
      return mcpSuccess({ message: `Webhook ${webhook_id} deleted` });
    } catch (error) {
      return mcpError(error, "contentful_delete_webhook");
    }
  });
}
