/**
 * Localization tools (5): locales, localization groups, set data
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { FramerClient } from "../api/client.js";
import {
  ListLocalesSchema,
  GetDefaultLocaleSchema,
  GetActiveLocaleSchema,
  ListLocalizationGroupsSchema,
  SetLocalizationDataSchema,
} from "../schemas/index.js";

export function registerLocalizationTools(server: McpServer, client: FramerClient): void {
  // ─── 1. framer_list_locales ────────────────────────────────────────
  server.tool(
    "framer_list_locales",
    "List all configured locales (languages/regions) in the Framer project.",
    ListLocalesSchema.shape,
    async () => {
      try {
        const locales = await client.getLocales();
        return mcpSuccess(locales);
      } catch (error) {
        return mcpError(error, "framer_list_locales");
      }
    },
  );

  // ─── 2. framer_get_default_locale ──────────────────────────────────
  server.tool(
    "framer_get_default_locale",
    "Get the default locale for the project.",
    GetDefaultLocaleSchema.shape,
    async () => {
      try {
        const locale = await client.getDefaultLocale();
        return mcpSuccess(locale);
      } catch (error) {
        return mcpError(error, "framer_get_default_locale");
      }
    },
  );

  // ─── 3. framer_get_active_locale ───────────────────────────────────
  server.tool(
    "framer_get_active_locale",
    "Get the currently active locale in the Framer editor.",
    GetActiveLocaleSchema.shape,
    async () => {
      try {
        const locale = await client.getActiveLocale();
        return mcpSuccess(locale);
      } catch (error) {
        return mcpError(error, "framer_get_active_locale");
      }
    },
  );

  // ─── 4. framer_list_localization_groups ────────────────────────────
  server.tool(
    "framer_list_localization_groups",
    "List all localization groups (pages, CMS items) with their localized string values.",
    ListLocalizationGroupsSchema.shape,
    async (params) => {
      try {
        ListLocalizationGroupsSchema.parse(params);
        const groups = await client.getLocalizationGroups();
        return mcpSuccess(groups);
      } catch (error) {
        return mcpError(error, "framer_list_localization_groups");
      }
    },
  );

  // ─── 5. framer_set_localization_data ───────────────────────────────
  server.tool(
    "framer_set_localization_data",
    "Set localized string values for a specific localization group. Provide locale-keyed string map.",
    SetLocalizationDataSchema.shape,
    async (params) => {
      try {
        const { group_id, data } = SetLocalizationDataSchema.parse(params);
        await client.setLocalizationData(group_id, data);
        return mcpSuccess({
          message: `Localization data updated for group ${group_id}`,
          localesUpdated: Object.keys(data).length,
        });
      } catch (error) {
        return mcpError(error, "framer_set_localization_data");
      }
    },
  );
}
