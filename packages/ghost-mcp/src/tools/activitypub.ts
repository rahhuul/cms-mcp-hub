/**
 * ActivityPub / Federation tools.
 * Ghost 6.0+ supports ActivityPub for federated publishing.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import {
  FollowActivityPubActorSchema,
  BoostActivityPubPostSchema,
  ReplyToActivityPubPostSchema,
} from "../schemas/index.js";

export function registerActivityPubTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_follow_activitypub_actor ─────────────────────────────────
  server.tool(
    "ghost_follow_activitypub_actor",
    "Follow an ActivityPub actor (federated user) from another Ghost instance or Mastodon/Pleroma. Requires Ghost 6.0+.",
    FollowActivityPubActorSchema.shape,
    async (p) => {
      try {
        const v = FollowActivityPubActorSchema.parse(p);
        await client.followActivityPubActor(v.actor_id);
        return mcpSuccess({ message: `Followed ActivityPub actor ${v.actor_id}` });
      } catch (error) {
        return mcpError(error, "ghost_follow_activitypub_actor");
      }
    },
  );

  // ─── ghost_boost_activitypub_post ───────────────────────────────────
  server.tool(
    "ghost_boost_activitypub_post",
    "Boost (repost) an ActivityPub post from the federated timeline. Requires Ghost 6.0+.",
    BoostActivityPubPostSchema.shape,
    async (p) => {
      try {
        const v = BoostActivityPubPostSchema.parse(p);
        await client.boostActivityPubPost(v.post_id);
        return mcpSuccess({ message: `Boosted ActivityPub post ${v.post_id}` });
      } catch (error) {
        return mcpError(error, "ghost_boost_activitypub_post");
      }
    },
  );

  // ─── ghost_reply_activitypub_post ───────────────────────────────────
  server.tool(
    "ghost_reply_activitypub_post",
    "Reply to an ActivityPub post from the federated timeline. Requires Ghost 6.0+.",
    ReplyToActivityPubPostSchema.shape,
    async (p) => {
      try {
        const v = ReplyToActivityPubPostSchema.parse(p);
        await client.replyToActivityPubPost(v.post_id, v.content);
        return mcpSuccess({ message: `Replied to ActivityPub post ${v.post_id}` });
      } catch (error) {
        return mcpError(error, "ghost_reply_activitypub_post");
      }
    },
  );
}
