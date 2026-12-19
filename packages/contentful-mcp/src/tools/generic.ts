/**
 * Generic tools (1): raw API fetch
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerGenericTools(_server: McpServer): void {
  // ─── 1. contentful_request ────────────────────────────────────────
  _server.tool(
    "contentful_request",
    "Make a generic API request to any Contentful Management API endpoint. Use for custom endpoints or unsupported operations. Provide the full path and method.",
    {
      method: z.enum(["GET", "PUT", "POST", "DELETE", "PATCH"]).default("GET").describe("HTTP method"),
      path: z
        .string()
        .describe("API path (e.g., '/spaces/space_id/entries', '/spaces/space_id/environments/master/content_types')"),
      data: z.record(z.unknown()).optional().describe("Request body"),
      headers: z.record(z.string()).optional().describe("Additional headers"),
    }.shape,
    async (_params) => {
      try {
        // This would need a generic request method in the client
        // For now, return an error
        return {
          content: [{ type: "text", text: JSON.stringify({ error: "Generic request not yet implemented" }) }],
          isError: true,
        };
      } catch (error) {
        return { content: [{ type: "text", text: JSON.stringify({ error: String(error) }) }], isError: true };
      }
    },
  );
}
