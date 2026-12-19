/**
 * Entry tools (8): list, get, create, update, delete, publish, unpublish, archive
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ContentfulClient } from "../api/client.js";
import {
  ListEntriesSchema,
  GetEntrySchema,
  CreateEntrySchema,
  UpdateEntrySchema,
  DeleteEntrySchema,
  PublishEntrySchema,
  UnpublishEntrySchema,
  ArchiveEntrySchema,
  UnarchiveEntrySchema,
} from "../schemas/index.js";

export function registerEntryTools(server: McpServer, client: ContentfulClient): void {
  // ─── 1. contentful_list_entries ───────────────────────────────────
  server.tool(
    "contentful_list_entries",
    "List entries with filtering, pagination, locale support, and cursor pagination. Supports filtering by content type, fields, tags, and dates.",
    ListEntriesSchema.shape,
    async (params) => {
      try {
        const validated = ListEntriesSchema.parse(params);
        const entries = await client.listEntries(validated);
        return mcpSuccess(entries);
      } catch (error) {
        return mcpError(error, "contentful_list_entries");
      }
    },
  );

  // ─── 2. contentful_get_entry ──────────────────────────────────────
  server.tool(
    "contentful_get_entry",
    "Get a single entry by ID with optional locale and reference resolution depth.",
    GetEntrySchema.shape,
    async (params) => {
      try {
        const validated = GetEntrySchema.parse(params);
        const { entry_id, ...queryParams } = validated;
        const entry = await client.getEntry(entry_id, queryParams);
        return mcpSuccess(entry);
      } catch (error) {
        return mcpError(error, "contentful_get_entry");
      }
    },
  );

  // ─── 3. contentful_create_entry ────────────────────────────────────
  server.tool(
    "contentful_create_entry",
    "Create a new entry for a specific content type. Provide field values as locale-keyed objects.",
    CreateEntrySchema.shape,
    async (params) => {
      try {
        const validated = CreateEntrySchema.parse(params);
        const { content_type_id, fields, entry_id } = validated;
        const entry = await client.createEntry(content_type_id, fields, entry_id);
        return mcpSuccess({
          ...entry,
          message: `Entry created in Content Type '${content_type_id}'`,
        });
      } catch (error) {
        return mcpError(error, "contentful_create_entry");
      }
    },
  );

  // ─── 4. contentful_update_entry ────────────────────────────────────
  server.tool(
    "contentful_update_entry",
    "Update an existing entry. Provide fields to update as locale-keyed objects. Supports optimistic locking via version.",
    UpdateEntrySchema.shape,
    async (params) => {
      try {
        const validated = UpdateEntrySchema.parse(params);
        const { entry_id, fields, version } = validated;
        const entry = await client.updateEntry(entry_id, fields, version);
        return mcpSuccess({
          ...entry,
          message: `Entry ${entry_id} updated`,
        });
      } catch (error) {
        return mcpError(error, "contentful_update_entry");
      }
    },
  );

  // ─── 5. contentful_delete_entry ────────────────────────────────────
  server.tool(
    "contentful_delete_entry",
    "Delete an entry by ID. The entry must be unpublished first.",
    DeleteEntrySchema.shape,
    async (params) => {
      try {
        const { entry_id } = DeleteEntrySchema.parse(params);
        await client.deleteEntry(entry_id);
        return mcpSuccess({ message: `Entry ${entry_id} deleted` });
      } catch (error) {
        return mcpError(error, "contentful_delete_entry");
      }
    },
  );

  // ─── 6. contentful_publish_entry ───────────────────────────────────
  server.tool(
    "contentful_publish_entry",
    "Publish an entry to make it available via the Content Delivery API. Supports optimistic locking via version.",
    PublishEntrySchema.shape,
    async (params) => {
      try {
        const validated = PublishEntrySchema.parse(params);
        const { entry_id, version } = validated;
        const entry = await client.publishEntry(entry_id, version);
        return mcpSuccess({
          ...entry,
          message: `Entry ${entry_id} published`,
        });
      } catch (error) {
        return mcpError(error, "contentful_publish_entry");
      }
    },
  );

  // ─── 7. contentful_unpublish_entry ─────────────────────────────────
  server.tool(
    "contentful_unpublish_entry",
    "Unpublish an entry to move it back to draft state.",
    UnpublishEntrySchema.shape,
    async (params) => {
      try {
        const { entry_id } = UnpublishEntrySchema.parse(params);
        const entry = await client.unpublishEntry(entry_id);
        return mcpSuccess({
          ...entry,
          message: `Entry ${entry_id} unpublished`,
        });
      } catch (error) {
        return mcpError(error, "contentful_unpublish_entry");
      }
    },
  );

  // ─── 8. contentful_archive_entry ───────────────────────────────────
  server.tool(
    "contentful_archive_entry",
    "Archive an entry (must be unpublished first).",
    ArchiveEntrySchema.shape,
    async (params) => {
      try {
        const { entry_id } = ArchiveEntrySchema.parse(params);
        const entry = await client.archiveEntry(entry_id);
        return mcpSuccess({
          ...entry,
          message: `Entry ${entry_id} archived`,
        });
      } catch (error) {
        return mcpError(error, "contentful_archive_entry");
      }
    },
  );

  // ─── 9. contentful_unarchive_entry ─────────────────────────────────
  server.tool(
    "contentful_unarchive_entry",
    "Unarchive an entry to restore it to draft state.",
    UnarchiveEntrySchema.shape,
    async (params) => {
      try {
        const { entry_id } = UnarchiveEntrySchema.parse(params);
        const entry = await client.unarchiveEntry(entry_id);
        return mcpSuccess({
          ...entry,
          message: `Entry ${entry_id} unarchived`,
        });
      } catch (error) {
        return mcpError(error, "contentful_unarchive_entry");
      }
    },
  );
}
