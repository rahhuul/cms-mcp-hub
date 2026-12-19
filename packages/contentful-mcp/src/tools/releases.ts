/**
 * Release tools (7): list, get, create, update, delete, publish, validate
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ContentfulClient } from "../api/client.js";
import {
  ListReleasesSchema,
  GetReleaseSchema,
  CreateReleaseSchema,
  UpdateReleaseSchema,
  DeleteReleaseSchema,
  PublishReleaseSchema,
  ValidateReleaseSchema,
} from "../schemas/index.js";

export function registerReleaseTools(server: McpServer, client: ContentfulClient): void {
  // ─── 1. contentful_list_releases ──────────────────────────────────
  server.tool(
    "contentful_list_releases",
    "List all releases in the space with pagination.",
    ListReleasesSchema.shape,
    async (params) => {
      try {
        const validated = ListReleasesSchema.parse(params);
        const releases = await client.listReleases(validated);
        return mcpSuccess(releases);
      } catch (error) {
        return mcpError(error, "contentful_list_releases");
      }
    },
  );

  // ─── 2. contentful_get_release ────────────────────────────────────
  server.tool(
    "contentful_get_release",
    "Get a specific release by ID with its actions and status.",
    GetReleaseSchema.shape,
    async (params) => {
      try {
        const { release_id } = GetReleaseSchema.parse(params);
        const release = await client.getRelease(release_id);
        return mcpSuccess(release);
      } catch (error) {
        return mcpError(error, "contentful_get_release");
      }
    },
  );

  // ─── 3. contentful_create_release ─────────────────────────────────
  server.tool(
    "contentful_create_release",
    "Create a new release with actions to publish, unpublish, archive, or unarchive entries, assets, or content types.",
    CreateReleaseSchema.shape,
    async (params) => {
      try {
        const validated = CreateReleaseSchema.parse(params);
        const release = await client.createRelease(validated);
        return mcpSuccess({
          ...release,
          message: `Release '${validated.name}' created with ${validated.actions.length} action(s)`,
        });
      } catch (error) {
        return mcpError(error, "contentful_create_release");
      }
    },
  );

  // ─── 4. contentful_update_release ──────────────────────────────────
  server.tool(
    "contentful_update_release",
    "Update an existing release's name or actions.",
    UpdateReleaseSchema.shape,
    async (params) => {
      try {
        const validated = UpdateReleaseSchema.parse(params);
        const { release_id, ...data } = validated;
        const release = await client.updateRelease(release_id, data);
        return mcpSuccess({
          ...release,
          message: `Release ${release_id} updated`,
        });
      } catch (error) {
        return mcpError(error, "contentful_update_release");
      }
    },
  );

  // ─── 5. contentful_delete_release ──────────────────────────────────
  server.tool("contentful_delete_release", "Delete a release by ID.", DeleteReleaseSchema.shape, async (params) => {
    try {
      const { release_id } = DeleteReleaseSchema.parse(params);
      await client.deleteRelease(release_id);
      return mcpSuccess({ message: `Release ${release_id} deleted` });
    } catch (error) {
      return mcpError(error, "contentful_delete_release");
    }
  });

  // ─── 6. contentful_publish_release ─────────────────────────────────
  server.tool(
    "contentful_publish_release",
    "Publish a release to execute all its actions (publish, unpublish, archive, unarchive).",
    PublishReleaseSchema.shape,
    async (params) => {
      try {
        const { release_id } = PublishReleaseSchema.parse(params);
        const release = await client.publishRelease(release_id);
        return mcpSuccess({
          ...release,
          message: `Release ${release_id} published and actions executed`,
        });
      } catch (error) {
        return mcpError(error, "contentful_publish_release");
      }
    },
  );

  // ─── 7. contentful_validate_release ────────────────────────────────
  server.tool(
    "contentful_validate_release",
    "Validate a release to check if all actions can be executed without errors.",
    ValidateReleaseSchema.shape,
    async (params) => {
      try {
        const { release_id } = ValidateReleaseSchema.parse(params);
        const validation = await client.validateRelease(release_id);
        return mcpSuccess({
          ...validation,
          message: validation.valid
            ? "Release is valid"
            : `Release has ${validation.errors.length} validation error(s)`,
        });
      } catch (error) {
        return mcpError(error, "contentful_validate_release");
      }
    },
  );
}
