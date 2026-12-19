/**
 * Zod schemas for all Strapi MCP tool inputs.
 */

import { z } from "zod";

const PaginationMixin = {
  page: z.number().min(1).default(1).describe("Page number (1-based)"),
  pageSize: z.number().min(1).max(100).default(25).describe("Items per page (max 100)"),
  start: z.number().min(0).optional().describe("Offset for offset-based pagination"),
  limit: z.number().min(1).max(100).optional().describe("Limit for offset-based pagination"),
  withCount: z.boolean().default(true).describe("Whether to include total count"),
};

const SortMixin = {
  sort: z
    .union([z.string(), z.array(z.string())])
    .optional()
    .describe("Sort order (e.g., 'title:asc' or ['title:asc', 'createdAt:desc'])"),
};

const FilterMixin = {
  filters: z.record(z.unknown()).optional().describe("Filter object with operators ($eq, $contains, $gt, $lt, etc.)"),
  _q: z.string().optional().describe("Full-text search query across fields"),
};

const PopulateMixin = {
  populate: z
    .union([z.string(), z.record(z.unknown())])
    .optional()
    .describe("Relations/components to populate (e.g., '*', 'categories', { categories: { fields: ['name'] } })"),
  fields: z.array(z.string()).optional().describe("Specific fields to return"),
};

const LocaleMixin = {
  locale: z.string().optional().describe("Locale code (e.g., 'en', 'fr')"),
};

const StatusMixin = {
  status: z.enum(["published", "draft"]).optional().describe("Publication status"),
};

const PublicationFilterMixin = {
  publicationFilter: z.enum(["all", "live", "preview"]).optional().describe("Filter by draft/published relationship"),
};

const FieldsMixin = {
  fields: z.array(z.string()).optional().describe("Specific fields to return"),
};

// ─── Collection Types ─────────────────────────────────────────────

export const ListDocumentsSchema = z.object({
  collection_uid: z.string().describe("Collection UID (plural API ID, e.g., 'articles', 'restaurants')"),
  ...PaginationMixin,
  ...SortMixin,
  ...FilterMixin,
  ...PopulateMixin,
  ...LocaleMixin,
  ...StatusMixin,
  ...PublicationFilterMixin,
});

export const GetDocumentSchema = z.object({
  collection_uid: z.string().describe("Collection UID"),
  document_id: z.string().describe("Document ID (documentId, not numeric id)"),
  ...PopulateMixin,
  ...FieldsMixin,
  ...LocaleMixin,
  ...StatusMixin,
});

export const CreateDocumentSchema = z.object({
  collection_uid: z.string().describe("Collection UID"),
  data: z.record(z.unknown()).describe("Document data (attributes)"),
  status: z.enum(["published", "draft"]).optional().describe("Publication status (default: published)"),
});

export const UpdateDocumentSchema = z.object({
  collection_uid: z.string().describe("Collection UID"),
  document_id: z.string().describe("Document ID (documentId)"),
  data: z.record(z.unknown()).describe("Document data to update"),
  status: z.enum(["published", "draft"]).optional().describe("Publication status (default: published)"),
});

export const DeleteDocumentSchema = z.object({
  collection_uid: z.string().describe("Collection UID"),
  document_id: z.string().describe("Document ID (documentId)"),
});

// ─── Single Types ────────────────────────────────────────────────

export const GetSingleTypeSchema = z.object({
  single_type_uid: z.string().describe("Single type UID (e.g., 'homepage', 'global')"),
  ...PopulateMixin,
  ...FieldsMixin,
  ...LocaleMixin,
  ...StatusMixin,
});

export const UpdateSingleTypeSchema = z.object({
  single_type_uid: z.string().describe("Single type UID"),
  data: z.record(z.unknown()).describe("Single type data to update"),
  status: z.enum(["published", "draft"]).optional().describe("Publication status (default: published)"),
});

export const DeleteSingleTypeSchema = z.object({
  single_type_uid: z.string().describe("Single type UID"),
});

// ─── Media Library (Files) ────────────────────────────────────────

export const ListFilesSchema = z.object({
  ...PaginationMixin,
  ...SortMixin,
  filters: z.record(z.unknown()).optional().describe("Filter files (e.g., { mime: { $contains: 'image' } })"),
});

export const GetFileSchema = z.object({
  file_id: z.union([z.string(), z.number()]).describe("File ID (numeric id or documentId)"),
});

export const UpdateFileSchema = z.object({
  file_id: z.union([z.string(), z.number()]).describe("File ID (numeric id or documentId)"),
  name: z.string().optional().describe("File name"),
  alternativeText: z.string().optional().describe("Alt text for accessibility"),
  caption: z.string().optional().describe("Caption"),
  focalPoint: z.object({ x: z.number(), y: z.number() }).optional().describe("Focal point for image cropping"),
});

export const UploadFileSchema = z
  .object({
    file: z.instanceof(Blob).optional().describe("File as Blob (browser)"),
    buffer: z.instanceof(Buffer).optional().describe("File as Buffer (Node.js)"),
    filename: z.string().optional().describe("Filename (required for Buffer uploads)"),
    mimetype: z.string().optional().describe("MIME type (required for Buffer uploads)"),
    fileInfo: z
      .object({
        name: z.string().optional(),
        alternativeText: z.string().optional(),
        caption: z.string().optional(),
      })
      .optional()
      .describe("File metadata"),
    folder: z.number().optional().describe("Folder ID to upload to"),
  })
  .refine((data) => data.file || data.buffer, {
    message: "Either 'file' (Blob) or 'buffer' (Buffer) must be provided",
  });

export const DeleteFileSchema = z.object({
  file_id: z.union([z.string(), z.number()]).describe("File ID (numeric id or documentId)"),
});

// ─── Folders ──────────────────────────────────────────────────────

export const ListFoldersSchema = z.object({
  ...PaginationMixin,
  ...SortMixin,
  filters: z.record(z.unknown()).optional().describe("Filter folders (e.g., { name: { $eq: 'Projects' } })"),
});

export const GetFolderSchema = z.object({
  folder_id: z.union([z.string(), z.number()]).describe("Folder ID (numeric id or documentId)"),
});

// ─── Content-Type Builder ─────────────────────────────────────────

export const ListContentTypesSchema = z.object({});

export const GetContentTypeSchema = z.object({
  uid: z.string().describe("Content type UID (e.g., 'api::article.article')"),
});

// ─── Users & Permissions ──────────────────────────────────────────

export const ListUsersSchema = z.object({
  ...PaginationMixin,
  ...SortMixin,
  ...FilterMixin,
  ...PopulateMixin,
  ...FieldsMixin,
  ...LocaleMixin,
});

export const GetUserSchema = z.object({
  user_id: z.union([z.string(), z.number()]).describe("User ID"),
  ...PopulateMixin,
  ...FieldsMixin,
  ...LocaleMixin,
});

export const ListRolesSchema = z.object({
  ...PaginationMixin,
  ...SortMixin,
  ...FilterMixin,
  ...PopulateMixin,
  ...FieldsMixin,
});

export const ListApiTokensSchema = z.object({
  ...PaginationMixin,
  ...SortMixin,
  ...FilterMixin,
});

// ─── Generic ──────────────────────────────────────────────────────

export const GenericFetchSchema = z.object({
  path: z.string().describe("API path (e.g., '/api/articles', '/api/upload/files')"),
  method: z.enum(["GET", "POST", "PUT", "DELETE", "PATCH"]).default("GET").describe("HTTP method"),
  query: z.record(z.unknown()).optional().describe("Query parameters"),
  body: z.record(z.unknown()).optional().describe("Request body"),
});
