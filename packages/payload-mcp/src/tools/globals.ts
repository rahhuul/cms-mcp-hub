/**
 * Global tools (2): get, update
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { PayloadClient } from "../api/client.js";
import { GetGlobalSchema, UpdateGlobalSchema } from "../schemas/index.js";

export function registerGlobalTools(server: McpServer, client: PayloadClient): void {
  // ─── 1. payload_get_global ────────────────────────────────────────
  server.tool(
    "payload_get_global",
    "Get a global configuration by slug with optional population and field selection.",
    GetGlobalSchema.shape,
    async (params) => {
      try {
        const { slug, ...queryParams } = GetGlobalSchema.parse(params);
        const result = await client.findGlobal(slug, queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "payload_get_global");
      }
    },
  );

  // ─── 2. payload_update_global ─────────────────────────────────────
  server.tool(
    "payload_update_global",
    "Update a global configuration by slug. Provide data as attributes object.",
    UpdateGlobalSchema.shape,
    async (params) => {
      try {
        const { slug, data, ...options } = UpdateGlobalSchema.parse(params);
        const result = await client.updateGlobal(slug, data, options);
        return mcpSuccess({
          ...result,
          message: `Global ${slug} updated`,
        });
      } catch (error) {
        return mcpError(error, "payload_update_global");
      }
    },
  );
}
