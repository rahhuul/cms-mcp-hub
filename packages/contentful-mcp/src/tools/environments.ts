/**
 * Environment tools (4): list, get, create, delete
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { ContentfulClient } from "../api/client.js";
import {
  ListEnvironmentsSchema,
  GetEnvironmentSchema,
  CreateEnvironmentSchema,
  DeleteEnvironmentSchema,
} from "../schemas/index.js";

export function registerEnvironmentTools(server: McpServer, client: ContentfulClient): void {
  // ─── 1. contentful_list_environments ──────────────────────────────
  server.tool(
    "contentful_list_environments",
    "List all environments in the space.",
    ListEnvironmentsSchema.shape,
    async () => {
      try {
        const environments = await client.listEnvironments();
        return mcpSuccess(environments);
      } catch (error) {
        return mcpError(error, "contentful_list_environments");
      }
    },
  );

  // ─── 2. contentful_get_environment ────────────────────────────────
  server.tool(
    "contentful_get_environment",
    "Get a specific environment by ID.",
    GetEnvironmentSchema.shape,
    async (params) => {
      try {
        const { environment_id } = GetEnvironmentSchema.parse(params);
        const environment = await client.getEnvironment(environment_id);
        return mcpSuccess(environment);
      } catch (error) {
        return mcpError(error, "contentful_get_environment");
      }
    },
  );

  // ─── 3. contentful_create_environment ─────────────────────────────
  server.tool(
    "contentful_create_environment",
    "Create a new environment with a specified ID and name.",
    CreateEnvironmentSchema.shape,
    async (params) => {
      try {
        const validated = CreateEnvironmentSchema.parse(params);
        const environment = await client.createEnvironment(validated.environment_id, validated.name);
        return mcpSuccess({
          ...environment,
          message: `Environment '${validated.name}' created with ID '${validated.environment_id}'`,
        });
      } catch (error) {
        return mcpError(error, "contentful_create_environment");
      }
    },
  );

  // ─── 4. contentful_delete_environment ─────────────────────────────
  server.tool(
    "contentful_delete_environment",
    "Delete an environment by ID. This action is irreversible.",
    DeleteEnvironmentSchema.shape,
    async (params) => {
      try {
        const { environment_id } = DeleteEnvironmentSchema.parse(params);
        await client.deleteEnvironment(environment_id);
        return mcpSuccess({ message: `Environment ${environment_id} deleted` });
      } catch (error) {
        return mcpError(error, "contentful_delete_environment");
      }
    },
  );
}
