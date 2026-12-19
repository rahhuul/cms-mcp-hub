/**
 * Space tools (2): list spaces, get space info
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ContentfulClient } from "../api/client.js";
import { GetSpaceInfoSchema, ListSpacesSchema } from "../schemas/index.js";

export function registerSpaceTools(server: McpServer, client: ContentfulClient): void {
  // ─── 1. contentful_get_space ──────────────────────────────────────
  server.tool(
    "contentful_get_space",
    "Get information about the current space including name, default locale, and available locales.",
    GetSpaceInfoSchema.shape,
    async () => {
      try {
        const space = await client.getSpaceInfo();
        return mcpSuccess(space);
      } catch (error) {
        return mcpError(error, "contentful_get_space");
      }
    },
  );

  // ─── 2. contentful_list_spaces ────────────────────────────────────
  server.tool(
    "contentful_list_spaces",
    "List all spaces the authenticated user has access to.",
    ListSpacesSchema.shape,
    async (params) => {
      try {
        const validated = ListSpacesSchema.parse(params);
        const spaces = await client.listSpaces(validated);
        return mcpSuccess(spaces);
      } catch (error) {
        return mcpError(error, "contentful_list_spaces");
      }
    },
  );
}
