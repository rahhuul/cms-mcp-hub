/**
 * COGS (Cost of Goods Sold) management tools.
 * Available in WooCommerce 10.3+.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { WooClient } from "../api/client.js";
import {
  GetProductCOGSSchema,
  SetProductCOGSSchema,
  GetCOGSReportSchema,
} from "../schemas/index.js";

export function registerCOGSTools(server: McpServer, client: WooClient): void {
  // ─── woo_product_cogs ───────────────────────────────────────────────
  server.tool(
    "woo_product_cogs",
    "Get Cost of Goods Sold (COGS) for a product. Returns cost and margin. Requires WC 10.3+.",
    GetProductCOGSSchema.shape,
    async (p) => {
      try {
        const v = GetProductCOGSSchema.parse(p);
        const cogs = await client.getProductCOGS(v.product_id);
        return mcpSuccess(cogs);
      } catch (error) {
        return mcpError(error, "woo_product_cogs");
      }
    },
  );

  // ─── woo_set_product_cogs ───────────────────────────────────────────
  server.tool(
    "woo_set_product_cogs",
    "Set Cost of Goods Sold (COGS) for a product. Requires WC 10.3+.",
    SetProductCOGSSchema.shape,
    async (p) => {
      try {
        const v = SetProductCOGSSchema.parse(p);
        const cogs = await client.setProductCOGS(v.product_id, { cost: v.cost, margin: v.margin });
        return mcpSuccess({
          ...cogs,
          message: `COGS set for product ${v.product_id}`,
        });
      } catch (error) {
        return mcpError(error, "woo_set_product_cogs");
      }
    },
  );

  // ─── woo_cogs_report ────────────────────────────────────────────────
  server.tool(
    "woo_cogs_report",
    "Get COGS report for products. Returns cost and margin for products. Optional filters by category and date range. Requires WC 10.3+.",
    GetCOGSReportSchema.shape,
    async (p) => {
      try {
        const v = GetCOGSReportSchema.parse(p);
        const report = await client.getCOGSReport({
          category: v.category,
          date_min: v.date_min,
          date_max: v.date_max,
        });
        return mcpSuccess({
          report,
          count: report.length,
        });
      } catch (error) {
        return mcpError(error, "woo_cogs_report");
      }
    },
  );
}