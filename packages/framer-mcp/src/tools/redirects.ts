/**
 * Redirects tools (5): list, create, bulk add, remove, reorder
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { FramerClient } from "../api/client.js";
import {
  ListRedirectsSchema,
  CreateRedirectSchema,
  AddRedirectsSchema,
  RemoveRedirectsSchema,
  SetRedirectOrderSchema,
} from "../schemas/index.js";

export function registerRedirectTools(server: McpServer, client: FramerClient): void {
  // ─── 1. framer_list_redirects ──────────────────────────────────────
  server.tool(
    "framer_list_redirects",
    "List all URL redirects configured in the Framer project.",
    ListRedirectsSchema.shape,
    async (params) => {
      try {
        ListRedirectsSchema.parse(params);
        const redirects = await client.getRedirects();
        return mcpSuccess(redirects);
      } catch (error) {
        return mcpError(error, "framer_list_redirects");
      }
    },
  );

  // ─── 2. framer_create_redirect ─────────────────────────────────────
  server.tool(
    "framer_create_redirect",
    "Create a new URL redirect. Redirects from a source path to a destination URL with specified HTTP status code.",
    CreateRedirectSchema.shape,
    async (params) => {
      try {
        const validated = CreateRedirectSchema.parse(params);
        const result = await client.addRedirects([validated]);
        const redirect = result[0];
        return mcpSuccess({
          ...redirect,
          message: `Redirect from '${validated.from}' to '${validated.to}' created`,
        });
      } catch (error) {
        return mcpError(error, "framer_create_redirect");
      }
    },
  );

  // ─── 3. framer_add_redirects ───────────────────────────────────────
  server.tool(
    "framer_add_redirects",
    "Bulk add or update multiple redirects at once. Existing redirects with matching IDs are updated.",
    AddRedirectsSchema.shape,
    async (params) => {
      try {
        const { redirects } = AddRedirectsSchema.parse(params);
        const result = await client.addRedirects(redirects);
        return mcpSuccess({
          redirects: result,
          message: `${result.length} redirect(s) added or updated`,
        });
      } catch (error) {
        return mcpError(error, "framer_add_redirects");
      }
    },
  );

  // ─── 4. framer_remove_redirects ────────────────────────────────────
  server.tool(
    "framer_remove_redirects",
    "Remove one or more redirects by their IDs.",
    RemoveRedirectsSchema.shape,
    async (params) => {
      try {
        const { redirect_ids } = RemoveRedirectsSchema.parse(params);
        await client.removeRedirects(redirect_ids);
        return mcpSuccess({ message: `${redirect_ids.length} redirect(s) removed` });
      } catch (error) {
        return mcpError(error, "framer_remove_redirects");
      }
    },
  );

  // ─── 5. framer_set_redirect_order ──────────────────────────────────
  server.tool(
    "framer_set_redirect_order",
    "Set the priority order of redirects. First match wins when processing requests.",
    SetRedirectOrderSchema.shape,
    async (params) => {
      try {
        const { redirect_ids } = SetRedirectOrderSchema.parse(params);
        await client.setRedirectOrder(redirect_ids);
        return mcpSuccess({ message: "Redirect order updated" });
      } catch (error) {
        return mcpError(error, "framer_set_redirect_order");
      }
    },
  );
}
