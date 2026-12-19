/**
 * SEO Head tools (2): get by URL, get via post object
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { YoastClient } from "../api/client.js";
import { GetSeoHeadSchema, GetPostSchema } from "../schemas/index.js";

export function registerSeoTools(server: McpServer, client: YoastClient): void {
  // ─── 1. yoast_get_seo_head ───────────────────────────────────────
  server.tool(
    "yoast_get_seo_head",
    "Get SEO metadata for any URL using Yoast's get_head endpoint. Returns prefabricated HTML and structured JSON with all SEO tags (title, description, Open Graph, Twitter Cards, Schema.org, canonical, robots, etc.).",
    GetSeoHeadSchema.shape,
    async (params) => {
      try {
        const { url } = GetSeoHeadSchema.parse(params);
        const result = await client.getSeoHead(url);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "yoast_get_seo_head");
      }
    },
  );

  // ─── 2. yoast_get_post_seo ───────────────────────────────────────
  server.tool(
    "yoast_get_post_seo",
    "Get SEO metadata for a specific WordPress post via the native WP REST API. Returns yoast_head and yoast_head_json fields with full SEO metadata.",
    GetPostSchema.shape,
    async (params) => {
      try {
        const { post_id } = GetPostSchema.parse(params);
        const fields = "id,title,link,yoast_head,yoast_head_json,meta";
        const post = await client.getPost(post_id, fields);
        return mcpSuccess({
          post: {
            id: post.id,
            title: post.title?.rendered,
            link: post.link,
            yoast_head: post.yoast_head,
            yoast_head_json: post.yoast_head_json,
            meta: post.meta,
          },
        });
      } catch (error) {
        return mcpError(error, "yoast_get_post_seo");
      }
    },
  );
}
