/**
 * Custom Routing / Collections tools.
 * Ghost 6.0+ supports custom routing with collections.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import { ListCollectionsSchema, CreateCollectionSchema, GetCollectionSchema } from "../schemas/index.js";

export function registerCustomRoutingTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_list_collections ────────────────────────────────────────
  server.tool(
    "ghost_list_collections",
    "List all custom collections (dynamic content groupings with filters). Requires Ghost 6.0+.",
    ListCollectionsSchema.shape,
    async (p) => {
      try {
        ListCollectionsSchema.parse(p);
        const result = await client.listCollections();
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_list_collections");
      }
    },
  );

  // ─── ghost_create_collection ───────────────────────────────────────
  server.tool(
    "ghost_create_collection",
    "Create a custom collection with an NQL filter. Requires Ghost 6.0+.",
    CreateCollectionSchema.shape,
    async (p) => {
      try {
        const v = CreateCollectionSchema.parse(p);
        const result = await client.createCollection({
          name: v.name,
          slug: v.slug,
          filter: v.filter,
        });
        return mcpSuccess({
          ...result,
          message: `Collection '${v.name}' created`,
        });
      } catch (error) {
        return mcpError(error, "ghost_create_collection");
      }
    },
  );

  // ─── ghost_get_collection ──────────────────────────────────────────
  server.tool(
    "ghost_get_collection",
    "Get a specific custom collection by ID. Requires Ghost 6.0+.",
    GetCollectionSchema.shape,
    async (p) => {
      try {
        const v = GetCollectionSchema.parse(p);
        const result = await client.getCollection(v.collection_id);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_get_collection");
      }
    },
  );
}
