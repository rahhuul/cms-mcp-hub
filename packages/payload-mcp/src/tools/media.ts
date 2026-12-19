/**
 * Media tools (1): upload
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { PayloadClient } from "../api/client.js";
import { UploadMediaSchema } from "../schemas/index.js";

export function registerMediaTools(server: McpServer, client: PayloadClient): void {
  // ─── 1. payload_upload_media ──────────────────────────────────────
  server.tool(
    "payload_upload_media",
    "Upload a file to the Payload media library. Supports file URLs, base64, or blob. Optionally provide metadata.",
    UploadMediaSchema.shape,
    async (params) => {
      try {
        const validated = UploadMediaSchema.parse(params);
        const { file, data } = validated;
        const result = await client.uploadMedia(file, data);
        return mcpSuccess({
          files: result,
          message: `${result.length} file(s) uploaded`,
        });
      } catch (error) {
        return mcpError(error, "payload_upload_media");
      }
    },
  );
}
