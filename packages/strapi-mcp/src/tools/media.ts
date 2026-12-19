/**
 * Media Library tools (7): list files, get file, update file, upload file, delete file, list folders, get folder
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { StrapiClient } from "../api/client.js";
import {
  ListFilesSchema,
  GetFileSchema,
  UpdateFileSchema,
  UploadFileSchema,
  DeleteFileSchema,
  ListFoldersSchema,
  GetFolderSchema,
} from "../schemas/index.js";

export function registerMediaTools(server: McpServer, client: StrapiClient): void {
  // ─── 1. strapi_list_files ──────────────────────────────────────────
  server.tool(
    "strapi_list_files",
    "List files from the Media Library with pagination, sorting, and filtering. Returns paginated file metadata.",
    ListFilesSchema.shape,
    async (params) => {
      try {
        const validated = ListFilesSchema.parse(params);
        const files = await client.findFiles({
          filters: validated.filters,
          sort: validated.sort,
          pagination: {
            page: validated.page,
            pageSize: validated.pageSize,
            start: validated.start,
            limit: validated.limit,
            withCount: validated.withCount,
          },
        });
        return mcpSuccess(files);
      } catch (error) {
        return mcpError(error, "strapi_list_files");
      }
    },
  );

  // ─── 2. strapi_get_file ────────────────────────────────────────────
  server.tool(
    "strapi_get_file",
    "Get a specific file from the Media Library by ID (numeric id or documentId).",
    GetFileSchema.shape,
    async (params) => {
      try {
        const { file_id } = GetFileSchema.parse(params);
        const file = await client.findOneFile(file_id);
        return mcpSuccess(file);
      } catch (error) {
        return mcpError(error, "strapi_get_file");
      }
    },
  );

  // ─── 3. strapi_update_file ─────────────────────────────────────────
  server.tool(
    "strapi_update_file",
    "Update file metadata in the Media Library (name, alt text, caption, focal point).",
    UpdateFileSchema.shape,
    async (params) => {
      try {
        const { file_id, ...fileInfo } = UpdateFileSchema.parse(params);
        const file = await client.updateFile(file_id, fileInfo);
        return mcpSuccess({
          ...file,
          message: `File ${file_id} metadata updated`,
        });
      } catch (error) {
        return mcpError(error, "strapi_update_file");
      }
    },
  );

  // ─── 4. strapi_upload_file ─────────────────────────────────────────
  server.tool(
    "strapi_upload_file",
    "Upload a file to the Media Library. Supports Blob (browser) or Buffer (Node.js). Optionally provide metadata and target folder.",
    UploadFileSchema.shape,
    async (params) => {
      try {
        const validated = UploadFileSchema.parse(params);
        // Note: In a real MCP context, the file would come from the client
        // This tool expects the file to be provided as base64 or the client handles file upload
        const result = await client.uploadFile(validated.file ?? validated.buffer!, {
          filename: validated.filename,
          mimetype: validated.mimetype,
          fileInfo: validated.fileInfo,
          folder: validated.folder,
        });
        return mcpSuccess({
          files: result,
          message: `${result.length} file(s) uploaded`,
        });
      } catch (error) {
        return mcpError(error, "strapi_upload_file");
      }
    },
  );

  // ─── 5. strapi_delete_file ─────────────────────────────────────────
  server.tool(
    "strapi_delete_file",
    "Delete a file from the Media Library by ID (numeric id or documentId).",
    DeleteFileSchema.shape,
    async (params) => {
      try {
        const { file_id } = DeleteFileSchema.parse(params);
        const result = await client.deleteFile(file_id);
        return mcpSuccess({
          ...result,
          message: `File ${file_id} deleted`,
        });
      } catch (error) {
        return mcpError(error, "strapi_delete_file");
      }
    },
  );

  // ─── 6. strapi_list_folders ────────────────────────────────────────
  server.tool(
    "strapi_list_folders",
    "List Media Library folders with pagination, sorting, and filtering. Use to find folder IDs for uploads.",
    ListFoldersSchema.shape,
    async (params) => {
      try {
        const validated = ListFoldersSchema.parse(params);
        const folders = await client.findFolders({
          filters: validated.filters,
          sort: validated.sort,
          pagination: {
            page: validated.page,
            pageSize: validated.pageSize,
            start: validated.start,
            limit: validated.limit,
            withCount: validated.withCount,
          },
        });
        return mcpSuccess(folders);
      } catch (error) {
        return mcpError(error, "strapi_list_folders");
      }
    },
  );

  // ─── 7. strapi_get_folder ──────────────────────────────────────────
  server.tool(
    "strapi_get_folder",
    "Get a specific Media Library folder by ID (numeric id or documentId).",
    GetFolderSchema.shape,
    async (params) => {
      try {
        const { folder_id } = GetFolderSchema.parse(params);
        const folder = await client.findOneFolder(folder_id);
        return mcpSuccess(folder);
      } catch (error) {
        return mcpError(error, "strapi_get_folder");
      }
    },
  );
}
