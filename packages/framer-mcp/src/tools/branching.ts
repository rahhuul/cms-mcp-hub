/**
 * Branching tools (5): list, get, active, create
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { FramerClient } from "../api/client.js";
import { ListBranchesSchema, GetBranchSchema, GetActiveBranchSchema, CreateBranchSchema } from "../schemas/index.js";

export function registerBranchingTools(server: McpServer, client: FramerClient): void {
  // ─── 1. framer_list_branches ───────────────────────────────────────
  server.tool(
    "framer_list_branches",
    "List all project branches with their names, main status, and timestamps.",
    ListBranchesSchema.shape,
    async () => {
      try {
        const branches = await client.getBranches();
        return mcpSuccess(branches);
      } catch (error) {
        return mcpError(error, "framer_list_branches");
      }
    },
  );

  // ─── 2. framer_get_branch ──────────────────────────────────────────
  server.tool("framer_get_branch", "Get a specific branch by ID.", GetBranchSchema.shape, async (params) => {
    try {
      const { branch_id } = GetBranchSchema.parse(params);
      const branch = await client.getBranch(branch_id);
      return mcpSuccess(branch);
    } catch (error) {
      return mcpError(error, "framer_get_branch");
    }
  });

  // ─── 3. framer_get_active_branch ───────────────────────────────────
  server.tool(
    "framer_get_active_branch",
    "Get the currently active branch (where edits are happening).",
    GetActiveBranchSchema.shape,
    async () => {
      try {
        const branch = await client.getActiveBranch();
        return mcpSuccess(branch);
      } catch (error) {
        return mcpError(error, "framer_get_active_branch");
      }
    },
  );

  // ─── 4. framer_create_branch ───────────────────────────────────────
  server.tool(
    "framer_create_branch",
    "Create a new branch and switch the editor to it. Branches are isolated copies for editing.",
    CreateBranchSchema.shape,
    async (params) => {
      try {
        const { name } = CreateBranchSchema.parse(params);
        const branch = await client.createBranch(name);
        return mcpSuccess({
          ...branch,
          message: `Branch '${name}' created and activated`,
        });
      } catch (error) {
        return mcpError(error, "framer_create_branch");
      }
    },
  );
}
