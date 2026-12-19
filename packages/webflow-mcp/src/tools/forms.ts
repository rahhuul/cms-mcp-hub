/**
 * Forms tools (2): list forms, list form submissions
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { WebflowClient } from "../api/client.js";
import { ListFormsSchema, ListFormSubmissionsSchema } from "../schemas/index.js";

export function registerFormTools(server: McpServer, client: WebflowClient): void {
  // ─── 1. webflow_list_forms ────────────────────────────────────────
  server.tool(
    "webflow_list_forms",
    "List all forms for a site with their metadata.",
    ListFormsSchema.shape,
    async (params) => {
      try {
        const { site_id } = ListFormsSchema.parse(params);
        const forms = await client.listForms(site_id);
        return mcpSuccess(forms);
      } catch (error) {
        return mcpError(error, "webflow_list_forms");
      }
    },
  );

  // ─── 2. webflow_list_form_submissions ─────────────────────────────
  server.tool(
    "webflow_list_form_submissions",
    "List form submissions for a specific form with pagination.",
    ListFormSubmissionsSchema.shape,
    async (params) => {
      try {
        const validated = ListFormSubmissionsSchema.parse(params);
        const { site_id, form_id, ...pagination } = validated;
        const submissions = await client.listFormSubmissions(site_id, form_id, pagination);
        return mcpSuccess(submissions);
      } catch (error) {
        return mcpError(error, "webflow_list_form_submissions");
      }
    },
  );
}
