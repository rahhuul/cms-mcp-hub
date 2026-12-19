/**
 * Authors tools.
 * Ghost supports managing authors (users) via Admin API.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { GhostClient } from "../api/client.js";
import { ListAuthorsSchema } from "../schemas/index.js";

export function registerAuthorTools(server: McpServer, client: GhostClient): void {
  // ─── ghost_list_authors ─────────────────────────────────────────────
  server.tool(
    "ghost_list_authors",
    "List all authors (staff users) with post counts. Supports pagination.",
    ListAuthorsSchema.shape,
    async (p) => {
      try {
        ListAuthorsSchema.parse(p);
        const result = await client.listAuthors();
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "ghost_list_authors");
      }
    },
  );
}
