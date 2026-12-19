/**
 * Generic tools (1): raw API fetch
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { PayloadClient } from "../api/client.js";
import { GenericRequestSchema } from "../schemas/index.js";

export function registerGenericTools(server: McpServer, client: PayloadClient): void {
  // ─── 1. payload_request ───────────────────────────────────────────
  server.tool(
    "payload_request",
    "Make a generic API request to any Payload endpoint. Use for custom endpoints or unsupported operations. Provide path, method, query params, and body.",
    GenericRequestSchema.shape,
    async (params) => {
      try {
        const { path, method, query, json, headers } = GenericRequestSchema.parse(params);
        const options: RequestInit & { json?: unknown; query?: Record<string, unknown> } = {
          method,
          headers: { "Content-Type": "application/json", ...headers },
        };
        if (json) {
          options.json = json;
        }
        if (query) {
          options.query = query;
        }
        const result = await client.request(path, options);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "payload_request");
      }
    },
  );
}
