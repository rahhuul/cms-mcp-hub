/**
 * System tools (3): project info, publish info, current user
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { FramerClient } from "../api/client.js";
import { GetProjectInfoSchema, GetPublishInfoSchema, GetCurrentUserSchema } from "../schemas/index.js";

export function registerSystemTools(server: McpServer, client: FramerClient): void {
  // ─── 1. framer_get_project_info ────────────────────────────────────
  server.tool(
    "framer_get_project_info",
    "Get Framer project metadata including name, ID, and URL.",
    GetProjectInfoSchema.shape,
    async () => {
      try {
        const info = await client.getProjectInfo();
        return mcpSuccess(info);
      } catch (error) {
        return mcpError(error, "framer_get_project_info");
      }
    },
  );

  // ─── 2. framer_get_publish_info ────────────────────────────────────
  server.tool(
    "framer_get_publish_info",
    "Get information about the currently published website including deployment ID and hostnames.",
    GetPublishInfoSchema.shape,
    async () => {
      try {
        const info = await client.getPublishInfo();
        return mcpSuccess(info);
      } catch (error) {
        return mcpError(error, "framer_get_publish_info");
      }
    },
  );

  // ─── 3. framer_get_current_user ────────────────────────────────────
  server.tool(
    "framer_get_current_user",
    "Get information about the authenticated user (API key owner).",
    GetCurrentUserSchema.shape,
    async () => {
      try {
        const user = await client.getCurrentUser();
        return mcpSuccess(user);
      } catch (error) {
        return mcpError(error, "framer_get_current_user");
      }
    },
  );
}
