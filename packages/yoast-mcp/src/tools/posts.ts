/**
 * Post tools (7): list, get, create, update, delete, meta
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { YoastClient } from "../api/client.js";
import {
  ListPostsSchema,
  GetPostSchema,
  CreatePostSchema,
  UpdatePostSchema,
  DeletePostSchema,
  GetPostMetaSchema,
  UpdatePostMetaSchema,
} from "../schemas/index.js";

export function registerPostTools(server: McpServer, client: YoastClient): void {
  // ─── 1. yoast_list_posts ────────────────────────────────────────
  server.tool(
    "yoast_list_posts",
    "List WordPress posts with filtering, pagination, and field selection. Includes Yoast SEO metadata (yoast_head, yoast_head_json, meta) when available.",
    ListPostsSchema.shape,
    async (params) => {
      try {
        const validated = ListPostsSchema.parse(params);
        const { ...queryParams } = validated;
        const posts = await client.listPosts(queryParams);
        return mcpSuccess(posts);
      } catch (error) {
        return mcpError(error, "yoast_list_posts");
      }
    },
  );

  // ─── 2. yoast_get_post ──────────────────────────────────────────
  server.tool(
    "yoast_get_post",
    "Get a single WordPress post by ID with optional field selection.",
    GetPostSchema.shape,
    async (params) => {
      try {
        const { post_id } = GetPostSchema.parse(params);
        const post = await client.getPost(post_id);
        return mcpSuccess(post);
      } catch (error) {
        return mcpError(error, "yoast_get_post");
      }
    },
  );

  // ─── 3. yoast_create_post ───────────────────────────────────────
  server.tool(
    "yoast_create_post",
    "Create a new WordPress post with optional Yoast SEO meta fields. Supports all standard post fields plus Yoast SEO meta.",
    CreatePostSchema.shape,
    async (params) => {
      try {
        const validated = CreatePostSchema.parse(params);
        const post = await client.createPost(validated);
        return mcpSuccess({
          ...post,
          message: `Post '${post.title?.rendered || validated.title}' created`,
        });
      } catch (error) {
        return mcpError(error, "yoast_create_post");
      }
    },
  );

  // ─── 4. yoast_update_post ───────────────────────────────────────
  server.tool(
    "yoast_update_post",
    "Update an existing WordPress post. Supports partial updates including Yoast SEO meta fields.",
    UpdatePostSchema.shape,
    async (params) => {
      try {
        const validated = UpdatePostSchema.parse(params);
        const { post_id, ...data } = validated;
        const post = await client.updatePost(post_id, data);
        return mcpSuccess({
          ...post,
          message: `Post ${post_id} updated`,
        });
      } catch (error) {
        return mcpError(error, "yoast_update_post");
      }
    },
  );

  // ─── 5. yoast_delete_post ───────────────────────────────────────
  server.tool(
    "yoast_delete_post",
    "Delete a WordPress post by ID. Can force delete (bypass trash).",
    DeletePostSchema.shape,
    async (params) => {
      try {
        const { post_id, force } = DeletePostSchema.parse(params);
        await client.deletePost(post_id, force);
        return mcpSuccess({ message: `Post ${post_id} deleted` });
      } catch (error) {
        return mcpError(error, "yoast_delete_post");
      }
    },
  );

  // ─── 6. yoast_get_post_meta ──────────────────────────────────────
  server.tool(
    "yoast_get_post_meta",
    "Get Yoast SEO post meta for a specific post. Returns all Yoast SEO meta keys and values.",
    GetPostMetaSchema.shape,
    async (params) => {
      try {
        const { post_id } = GetPostMetaSchema.parse(params);
        const meta = await client.getPostMeta(post_id);
        return mcpSuccess({
          post_id,
          meta,
          message: `Retrieved ${Object.keys(meta).length} meta fields`,
        });
      } catch (error) {
        return mcpError(error, "yoast_get_post_meta");
      }
    },
  );

  // ─── 7. yoast_update_post_meta ───────────────────────────────────
  server.tool(
    "yoast_update_post_meta",
    "Update Yoast SEO post meta for a post. All values must be strings. See YoastPostMeta for available keys (analysis scores, advanced settings, social, schema, primary terms).",
    UpdatePostMetaSchema.shape,
    async (params) => {
      try {
        const validated = UpdatePostMetaSchema.parse(params);
        const { post_id, meta } = validated;
        const post = await client.updatePostMeta(post_id, meta);
        return mcpSuccess({
          ...post,
          message: `Post meta updated for post ${post_id}`,
        });
      } catch (error) {
        return mcpError(error, "yoast_update_post_meta");
      }
    },
  );
}
