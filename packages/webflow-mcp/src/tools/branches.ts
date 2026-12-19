/**
 * Branches tools (5): list, get, create, publish, deploy
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { WebflowClient } from "../api/client.js";
import {
  ListBranchesSchema,
  GetBranchSchema,
  CreateBranchSchema,
  PublishBranchSchema,
  DeployBranchSchema,
} from "../schemas/index.js";

export function registerBranchTools(server: McpServer, client: WebflowClient): void {
  // ─── 1. webflow_list_branches ─────────────────────────────────────
  server.tool(
    "webflow_list_branches",
    "List all branches for a site with their status and timestamps.",
    ListBranchesSchema.shape,
    async (params) => {
      try {
        const { site_id } = ListBranchesSchema.parse(params);
        const branches = await client.listBranches(site_id);
        return mcpSuccess(branches);
      } catch (error) {
        return mcpError(error, "webflow_list_branches");
      }
    },
  );

  // ─── 2. webflow_get_branch ────────────────────────────────────────
  server.tool(
    "webflow_get_branch",
    "Get a specific branch by ID with its status and metadata.",
    GetBranchSchema.shape,
    async (params) => {
      try {
        const { site_id, branch_id } = GetBranchSchema.parse(params);
        const branch = await client.getBranch(site_id, branch_id);
        return mcpSuccess(branch);
      } catch (error) {
        return mcpError(error, "webflow_get_branch");
      }
    },
  );

  // ─── 3. webflow_create_branch ─────────────────────────────────────
  server.tool(
    "webflow_create_branch",
    "Create a new branch from main or another branch for isolated editing.",
    CreateBranchSchema.shape,
    async (params) => {
      try {
        const validated = CreateBranchSchema.parse(params);
        const { site_id, ...data } = validated;
        const branch = await client.createBranch(site_id, data);
        return mcpSuccess({
          ...branch,
          message: `Branch '${data.name}' created`,
        });
      } catch (error) {
        return mcpError(error, "webflow_create_branch");
      }
    },
  );

  // ─── 4. webflow_publish_branch ────────────────────────────────────
  server.tool(
    "webflow_publish_branch",
    "Publish a branch to generate a preview deployment.",
    PublishBranchSchema.shape,
    async (params) => {
      try {
        const validated = PublishBranchSchema.parse(params);
        const { site_id, branch_id, ...data } = validated;
        const result = await client.publishBranch(site_id, branch_id, data);
        return mcpSuccess({
          ...result,
          message: `Branch ${branch_id} published for preview`,
        });
      } catch (error) {
        return mcpError(error, "webflow_publish_branch");
      }
    },
  );

  // ─── 5. webflow_deploy_branch ─────────────────────────────────────
  server.tool(
    "webflow_deploy_branch",
    "Deploy a published branch to production (custom domains).",
    DeployBranchSchema.shape,
    async (params) => {
      try {
        const { site_id, branch_id, deployment_id } = DeployBranchSchema.parse(params);
        await client.deployBranch(site_id, branch_id, deployment_id);
        return mcpSuccess({ message: `Branch ${branch_id} deployed to production` });
      } catch (error) {
        return mcpError(error, "webflow_deploy_branch");
      }
    },
  );
}
