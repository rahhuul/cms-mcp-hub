/**
 * Multi-Newsletter Management tools.
 * Ghost 5.0+ supports multiple newsletters per publication.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import {
  ListNewslettersSchema,
  CreateNewsletterSchema,
  GetNewsletterSchema,
  SendNewsletterSchema,
  GetNewsletterStatsSchema,
} from "../schemas/index.js";

export function registerNewsletterTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_list_newsletters ───────────────────────────────────────
  server.tool(
    "ghost_list_newsletters",
    "List all newsletters for the publication. Supports pagination. Requires Ghost 5.0+.",
    ListNewslettersSchema.shape,
    async (p) => {
      try {
        const v = ListNewslettersSchema.parse(p);
        const result = await client.listNewsletters({
          limit: v.limit,
          page: v.page,
        });
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_list_newsletters");
      }
    },
  );

  // ─── ghost_create_newsletter ──────────────────────────────────────
  server.tool(
    "ghost_create_newsletter",
    "Create a new newsletter. Requires Ghost 5.0+.",
    CreateNewsletterSchema.shape,
    async (p) => {
      try {
        const v = CreateNewsletterSchema.parse(p);
        const result = await client.createNewsletter({
          name: v.name,
          slug: v.slug,
          description: v.description,
          status: v.status,
        });
        return mcpSuccess({
          ...result,
          message: `Newsletter '${v.name}' created`,
        });
      } catch (error) {
        return mcpError(error, "ghost_create_newsletter");
      }
    },
  );

  // ─── ghost_get_newsletter ─────────────────────────────────────────
  server.tool(
    "ghost_get_newsletter",
    "Get a specific newsletter by ID. Requires Ghost 5.0+.",
    GetNewsletterSchema.shape,
    async (p) => {
      try {
        const v = GetNewsletterSchema.parse(p);
        const result = await client.getNewsletter(v.newsletter_id);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_get_newsletter");
      }
    },
  );

  // ─── ghost_send_newsletter ────────────────────────────────────────
  server.tool(
    "ghost_send_newsletter",
    "Send a newsletter issue using a published post. Requires Ghost 5.0+.",
    SendNewsletterSchema.shape,
    async (p) => {
      try {
        const v = SendNewsletterSchema.parse(p);
        await client.sendNewsletter(v.newsletter_id, v.post_id);
        return mcpSuccess({ message: `Newsletter sent for post ${v.post_id}` });
      } catch (error) {
        return mcpError(error, "ghost_send_newsletter");
      }
    },
  );

  // ─── ghost_get_newsletter_stats ───────────────────────────────────
  server.tool(
    "ghost_get_newsletter_stats",
    "Get newsletter statistics (sent, opened, clicked, unsubscribed). Requires Ghost 5.0+.",
    GetNewsletterStatsSchema.shape,
    async (p) => {
      try {
        const v = GetNewsletterStatsSchema.parse(p);
        const stats = await client.getNewsletterStats(v.newsletter_id);
        return mcpSuccess(stats);
      } catch (error) {
        return mcpError(error, "ghost_get_newsletter_stats");
      }
    },
  );
}
