/**
 * Newsletter Subscription tools.
 * Ghost 5.0+ supports managing newsletter subscriptions for members.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import {
  GetMemberNewsletterSubscriptionsSchema,
  SubscribeMemberToNewsletterSchema,
  UnsubscribeMemberFromNewsletterSchema,
} from "../schemas/index.js";

export function registerNewsletterSubscriptionTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_get_member_newsletter_subscriptions ───────────────────────
  server.tool(
    "ghost_get_member_newsletter_subscriptions",
    "Get newsletter subscriptions for a member. Requires Ghost 5.0+.",
    GetMemberNewsletterSubscriptionsSchema.shape,
    async (p) => {
      try {
        const v = GetMemberNewsletterSubscriptionsSchema.parse(p);
        const result = await client.getMemberNewsletterSubscriptions(v.member_id);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_get_member_newsletter_subscriptions");
      }
    },
  );

  // ─── ghost_subscribe_member_to_newsletter ────────────────────────────
  server.tool(
    "ghost_subscribe_member_to_newsletter",
    "Subscribe a member to a newsletter. Requires Ghost 5.0+.",
    SubscribeMemberToNewsletterSchema.shape,
    async (p) => {
      try {
        const v = SubscribeMemberToNewsletterSchema.parse(p);
        await client.subscribeMemberToNewsletter(v.member_id, v.newsletter_id);
        return mcpSuccess({ message: `Member ${v.member_id} subscribed to newsletter ${v.newsletter_id}` });
      } catch (error) {
        return mcpError(error, "ghost_subscribe_member_to_newsletter");
      }
    },
  );

  // ─── ghost_unsubscribe_member_from_newsletter ────────────────────────
  server.tool(
    "ghost_unsubscribe_member_from_newsletter",
    "Unsubscribe a member from a newsletter. Requires Ghost 5.0+.",
    UnsubscribeMemberFromNewsletterSchema.shape,
    async (p) => {
      try {
        const v = UnsubscribeMemberFromNewsletterSchema.parse(p);
        await client.unsubscribeMemberFromNewsletter(v.member_id, v.newsletter_id);
        return mcpSuccess({ message: `Member ${v.member_id} unsubscribed from newsletter ${v.newsletter_id}` });
      } catch (error) {
        return mcpError(error, "ghost_unsubscribe_member_from_newsletter");
      }
    },
  );
}
