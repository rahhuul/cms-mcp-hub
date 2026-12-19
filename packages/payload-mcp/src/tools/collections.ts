/**
 * Collection tools (7): list, get, count, create, update, bulk update, delete
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { PayloadClient } from "../api/client.js";
import {
  ListDocumentsSchema,
  GetDocumentSchema,
  CountDocumentsSchema,
  CreateDocumentSchema,
  UpdateDocumentSchema,
  UpdateBulkDocumentsSchema,
  DeleteDocumentSchema,
  DeleteBulkDocumentsSchema,
} from "../schemas/index.js";

export function registerCollectionTools(server: McpServer, client: PayloadClient): void {
  // ─── 1. payload_list_documents ────────────────────────────────────
  server.tool(
    "payload_list_documents",
    "List documents from a collection with filtering, sorting, pagination, and population. Returns paginated results with metadata.",
    ListDocumentsSchema.shape,
    async (params) => {
      try {
        const validated = ListDocumentsSchema.parse(params);
        const { collection, ...queryParams } = validated;
        const result = await client.find(collection, queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "payload_list_documents");
      }
    },
  );

  // ─── 2. payload_get_document ──────────────────────────────────────
  server.tool(
    "payload_get_document",
    "Get a single document from a collection by ID with optional population and field selection.",
    GetDocumentSchema.shape,
    async (params) => {
      try {
        const { collection, id, ...queryParams } = GetDocumentSchema.parse(params);
        const result = await client.findByID(collection, id, queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "payload_get_document");
      }
    },
  );

  // ─── 3. payload_count_documents ───────────────────────────────────
  server.tool(
    "payload_count_documents",
    "Count documents in a collection with optional filtering.",
    CountDocumentsSchema.shape,
    async (params) => {
      try {
        const validated = CountDocumentsSchema.parse(params);
        const { collection, ...queryParams } = validated;
        const result = await client.count(collection, queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "payload_count_documents");
      }
    },
  );

  // ─── 4. payload_create_document ───────────────────────────────────
  server.tool(
    "payload_create_document",
    "Create a new document in a collection. Provide document data as attributes object.",
    CreateDocumentSchema.shape,
    async (params) => {
      try {
        const validated = CreateDocumentSchema.parse(params);
        const { collection, data, ...options } = validated;
        const result = await client.create(collection, data, options);
        return mcpSuccess({
          ...result,
          message: `Document created in ${collection}`,
        });
      } catch (error) {
        return mcpError(error, "payload_create_document");
      }
    },
  );

  // ─── 5. payload_update_document ───────────────────────────────────
  server.tool(
    "payload_update_document",
    "Update an existing document in a collection by ID. Partial updates supported.",
    UpdateDocumentSchema.shape,
    async (params) => {
      try {
        const validated = UpdateDocumentSchema.parse(params);
        const { collection, id, data, ...options } = validated;
        const result = await client.update(collection, id, data, options);
        return mcpSuccess({
          ...result,
          message: `Document ${id} updated in ${collection}`,
        });
      } catch (error) {
        return mcpError(error, "payload_update_document");
      }
    },
  );

  // ─── 6. payload_update_bulk_documents ─────────────────────────────
  server.tool(
    "payload_update_bulk_documents",
    "Update multiple documents in a collection matching a where clause. Supports bulk updates.",
    UpdateBulkDocumentsSchema.shape,
    async (params) => {
      try {
        const validated = UpdateBulkDocumentsSchema.parse(params);
        const { collection, where, data, ...options } = validated;
        const result = await client.updateBulk(collection, where, data, options);
        return mcpSuccess({
          ...result,
          message: `Bulk update performed on ${collection}`,
        });
      } catch (error) {
        return mcpError(error, "payload_update_bulk_documents");
      }
    },
  );

  // ─── 7. payload_delete_document ───────────────────────────────────
  server.tool(
    "payload_delete_document",
    "Delete a document from a collection by ID.",
    DeleteDocumentSchema.shape,
    async (params) => {
      try {
        const { collection, id } = DeleteDocumentSchema.parse(params);
        await client.delete(collection, id);
        return mcpSuccess({ message: `Document ${id} deleted from ${collection}` });
      } catch (error) {
        return mcpError(error, "payload_delete_document");
      }
    },
  );

  // ─── 8. payload_delete_bulk_documents ─────────────────────────────
  server.tool(
    "payload_delete_bulk_documents",
    "Delete multiple documents from a collection matching a where clause.",
    DeleteBulkDocumentsSchema.shape,
    async (params) => {
      try {
        const validated = DeleteBulkDocumentsSchema.parse(params);
        const { collection, where } = validated;
        const result = await client.deleteBulk(collection, where);
        return mcpSuccess({
          ...result,
          message: `Bulk delete performed on ${collection}`,
        });
      } catch (error) {
        return mcpError(error, "payload_delete_bulk_documents");
      }
    },
  );
}
