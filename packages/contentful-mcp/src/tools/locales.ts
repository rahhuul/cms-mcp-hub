/**
 * Locale tools (1): list
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ContentfulClient } from "../api/client.js";
import { ListLocalesSchema } from "../schemas/index.js";

export function registerLocaleTools(server: McpServer, client: ContentfulClient): void {
  // ─── 1. contentful_list_locales ───────────────────────────────────
  server.tool(
    "contentful_list_locales",
    "List all configured locales for the space with their codes, names, and default status.",
    ListLocalesSchema.shape,
    async () => {
      try {
        const locales = await client.listLocales();
        return mcpSuccess(locales);
      } catch (error) {
        return mcpError(error, "contentful_list_locales");
      }
    },
  );
}
