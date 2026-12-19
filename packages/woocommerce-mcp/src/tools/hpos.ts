/**
 * HPOS (High Performance Order Storage) management tools.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { WooClient } from "../api/client.js";
import {
  GetHPOSStatusSchema,
  SetHPOSSyncSchema,
  RunHPOSMigrationSchema,
  GetHPOSMigrationStatusSchema,
} from "../schemas/index.js";

export function registerHPOSTools(server: McpServer, client: WooClient): void {
  // ─── woo_hpos_status ────────────────────────────────────────────────
  server.tool(
    "woo_hpos_status",
    "Get HPOS (High Performance Order Storage) status. Returns whether HPOS is enabled, migration completed, sync enabled, and tables exist.",
    GetHPOSStatusSchema.shape,
    async () => {
      try {
        const status = await client.getHPOSStatus();
        return mcpSuccess(status);
      } catch (error) {
        return mcpError(error, "woo_hpos_status");
      }
    },
  );

  // ─── woo_hpos_set_sync ──────────────────────────────────────────────
  server.tool(
    "woo_hpos_set_sync",
    "Enable or disable HPOS sync. When disabled, order data written to legacy wp_postmeta tables will not sync to HPOS tables.",
    SetHPOSSyncSchema.shape,
    async (p) => {
      try {
        const v = SetHPOSSyncSchema.parse(p);
        const status = await client.setHPOSSync(v.enabled);
        return mcpSuccess({
          ...status,
          message: v.enabled ? "HPOS sync enabled" : "HPOS sync disabled (legacy writes will not sync)",
        });
      } catch (error) {
        return mcpError(error, "woo_hpos_set_sync");
      }
    },
  );

  // ─── woo_hpos_migrate ───────────────────────────────────────────────
  server.tool(
    "woo_hpos_migrate",
    "Run HPOS migration to migrate order data from legacy wp_postmeta tables to HPOS custom tables. Returns a job ID to track progress.",
    RunHPOSMigrationSchema.shape,
    async () => {
      try {
        const result = await client.runHPOSMigration();
        return mcpSuccess({
          ...result,
          message: "HPOS migration started",
        });
      } catch (error) {
        return mcpError(error, "woo_hpos_migrate");
      }
    },
  );

  // ─── woo_hpos_migration_status ──────────────────────────────────────
  server.tool(
    "woo_hpos_migration_status",
    "Get the status of an HPOS migration job by job ID.",
    GetHPOSMigrationStatusSchema.shape,
    async (p) => {
      try {
        const v = GetHPOSMigrationStatusSchema.parse(p);
        const status = await client.getHPOSMigrationStatus(v.job_id);
        return mcpSuccess(status);
      } catch (error) {
        return mcpError(error, "woo_hpos_migration_status");
      }
    },
  );
}