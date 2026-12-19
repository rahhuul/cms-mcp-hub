/**
 * Collection types tools (6): list, get, create, update, delete, find one
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { StrapiClient } from "../api/client.js";
import {
  ListDocumentsSchema,
  GetDocumentSchema,
  CreateDocumentSchema,
  UpdateDocumentSchema,
  DeleteDocumentSchema,
} from "../schemas/index.js";

export function registerCollectionTools(server: McpServer, client: StrapiClient): void {
  // ─── 1. strapi_list_documents ─────────────────────────────────────
  server.tool(
    "strapi_list_documents",
    "List documents from a collection type with filtering, sorting, pagination, and population. Returns paginated results with metadata.",
    ListDocumentsSchema.shape,
    async (params) => {
      try {
        const validated = ListDocumentsSchema.parse(params);
        const { collection_uid, ...queryParams } = validated;
        const result = await client.findDocuments(collection_uid, queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "strapi_list_documents");
      }
    },
  );

  // ─── 2. strapi_get_document ────────────────────────────────────────
  server.tool(
    "strapi_get_document",
    "Get a single document from a collection type by documentId with optional population and field selection.",
    GetDocumentSchema.shape,
    async (params) => {
      try {
        const { collection_uid, document_id, ...queryParams } = GetDocumentSchema.parse(params);
        const result = await client.findOneDocument(collection_uid, document_id, queryParams);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "strapi_get_document");
      }
    },
  );

  // ─── 3. strapi_create_document ─────────────────────────────────────
  server.tool(
    "strapi_create_document",
    "Create a new document in a collection type. Provide document data as attributes object. Can create as draft or published.",
    CreateDocumentSchema.shape,
    async (params) => {
      try {
        const { collection_uid, data, status } = CreateDocumentSchema.parse(params);
        const result = await client.createDocument(collection_uid, data, status ? { status } : undefined);
        return mcpSuccess({
          ...result,
          message: `Document created in ${collection_uid}`,
        });
      } catch (error) {
        return mcpError(error, "strapi_create_document");
      }
    },
  );

  // ─── 4. strapi_update_document ─────────────────────────────────────
  server.tool(
    "strapi_update_document",
    "Update an existing document in a collection type by documentId. Partial updates supported. Can update draft or published version.",
    UpdateDocumentSchema.shape,
    async (params) => {
      try {
        const { collection_uid, document_id, data, status } = UpdateDocumentSchema.parse(params);
        const result = await client.updateDocument(collection_uid, document_id, data, status ? { status } : undefined);
        return mcpSuccess({
          ...result,
          message: `Document ${document_id} updated in ${collection_uid}`,
        });
      } catch (error) {
        return mcpError(error, "strapi_update_document");
      }
    },
  );

  // ─── 5. strapi_delete_document ─────────────────────────────────────
  server.tool(
    "strapi_delete_document",
    "Permanently delete a document from a collection type by documentId. This action is irreversible.",
    DeleteDocumentSchema.shape,
    async (params) => {
      try {
        const { collection_uid, document_id } = DeleteDocumentSchema.parse(params);
        await client.deleteDocument(collection_uid, document_id);
        return mcpSuccess({ message: `Document ${document_id} deleted from ${collection_uid}` });
      } catch (error) {
        return mcpError(error, "strapi_delete_document");
      }
    },
  );
}
