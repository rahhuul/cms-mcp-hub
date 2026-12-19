/**
 * Publishing tools (6): changes, publish, deploy, deployments
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { FramerClient } from "../api/client.js";
import {
  GetChangedPathsSchema,
  GetChangeContributorsSchema,
  PublishSchema,
  DeploySchema,
  GetDeploymentSchema,
  ListDeploymentsSchema,
} from "../schemas/index.js";

export function registerPublishingTools(server: McpServer, client: FramerClient): void {
  // ─── 1. framer_get_changed_paths ───────────────────────────────────
  server.tool(
    "framer_get_changed_paths",
    "Get paths of pages that have changed since the last publish. Returns added, removed, and modified paths.",
    GetChangedPathsSchema.shape,
    async () => {
      try {
        const changes = await client.getChangedPaths();
        return mcpSuccess(changes);
      } catch (error) {
        return mcpError(error, "framer_get_changed_paths");
      }
    },
  );

  // ─── 2. framer_get_change_contributors ─────────────────────────────
  server.tool(
    "framer_get_change_contributors",
    "Get list of authors who made changes between two versions.",
    GetChangeContributorsSchema.shape,
    async (params) => {
      try {
        const { from_version, to_version } = GetChangeContributorsSchema.parse(params);
        const contributors = await client.getChangeContributors(from_version, to_version);
        return mcpSuccess(contributors);
      } catch (error) {
        return mcpError(error, "framer_get_change_contributors");
      }
    },
  );

  // ─── 3. framer_publish ─────────────────────────────────────────────
  server.tool(
    "framer_publish",
    "Publish a new preview link with all current changes. Returns deployment info and preview hostnames.",
    PublishSchema.shape,
    async () => {
      try {
        const result = await client.publish();
        return mcpSuccess({
          ...result,
          message: `Preview published: ${result.hostnames.join(", ")}`,
        });
      } catch (error) {
        return mcpError(error, "framer_publish");
      }
    },
  );

  // ─── 4. framer_deploy ──────────────────────────────────────────────
  server.tool(
    "framer_deploy",
    "Promote a published preview deployment to production (custom domains).",
    DeploySchema.shape,
    async (params) => {
      try {
        const { deployment_id } = DeploySchema.parse(params);
        const deployment = await client.deploy(deployment_id);
        return mcpSuccess({
          ...deployment,
          message: `Deployment ${deployment_id} promoted to production`,
        });
      } catch (error) {
        return mcpError(error, "framer_deploy");
      }
    },
  );

  // ─── 5. framer_get_deployment ──────────────────────────────────────
  server.tool(
    "framer_get_deployment",
    "Get status and details of a specific deployment.",
    GetDeploymentSchema.shape,
    async (params) => {
      try {
        const { deployment_id } = GetDeploymentSchema.parse(params);
        const deployment = await client.getDeployment(deployment_id);
        return mcpSuccess(deployment);
      } catch (error) {
        return mcpError(error, "framer_get_deployment");
      }
    },
  );

  // ─── 6. framer_list_deployments ────────────────────────────────────
  server.tool(
    "framer_list_deployments",
    "List all deployments for the project with pagination.",
    ListDeploymentsSchema.shape,
    async (params) => {
      try {
        ListDeploymentsSchema.parse(params);
        const deployments = await client.listDeployments();
        return mcpSuccess(deployments);
      } catch (error) {
        return mcpError(error, "framer_list_deployments");
      }
    },
  );
}
