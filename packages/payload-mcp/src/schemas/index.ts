/**
 * Zod schemas for all Payload MCP tool inputs.
 */

import { z } from "zod";

const PaginationMixin = {
  limit: z.number().min(1).max(1000).default(100).describe("Items per page (max 1000)"),
  page: z.number().min(1).default(1).describe("Page number"),
};

const DepthMixin = {
  depth: z.number().min(0).max(10).default(0).describe("Relationship depth to populate"),
};

const LocaleMixin = {
  locale: z.string().optional().describe("Locale code (e.g., 'en', 'fr')"),
  fallbackLocale: z.string().optional().describe("Fallback locale code"),
};

const DraftMixin = {
  draft: z.boolean().default(false).describe("Include draft documents"),
};

const SortMixin = {
  sort: z.string().optional().describe("Sort field(s) (e.g., '-createdAt', 'title')"),
};

const WhereMixin = {
  where: z.record(z.unknown()).optional().describe("Advanced filter query"),
};

const SelectMixin = {
  select: z.string().optional().describe("Fields to select (comma-separated)"),
};

const PopulateMixin = {
  populate: z.string().optional().describe("Fields to populate (comma-separated)"),
};

// ─── Collections ──────────────────────────────────────────────────

export const ListDocumentsSchema = z.object({
  collection: z.string().describe("Collection slug"),
  ...PaginationMixin,
  ...DepthMixin,
  ...LocaleMixin,
  ...DraftMixin,
  ...SortMixin,
  ...WhereMixin,
  ...SelectMixin,
  ...PopulateMixin,
});

export const GetDocumentSchema = z.object({
  collection: z.string().describe("Collection slug"),
  id: z.union([z.string(), z.number()]).describe("Document ID"),
  ...DepthMixin,
  ...LocaleMixin,
  ...DraftMixin,
  ...SelectMixin,
  ...PopulateMixin,
});

export const CountDocumentsSchema = z.object({
  collection: z.string().describe("Collection slug"),
  ...WhereMixin,
  ...DraftMixin,
  ...LocaleMixin,
});

export const CreateDocumentSchema = z.object({
  collection: z.string().describe("Collection slug"),
  data: z.record(z.unknown()).describe("Document data"),
  ...DepthMixin,
  ...LocaleMixin,
  fallbackLocale: z.string().optional().describe("Fallback locale code"),
  file: z.string().optional().describe("File URL or base64 for upload"),
});

export const UpdateDocumentSchema = z.object({
  collection: z.string().describe("Collection slug"),
  id: z.union([z.string(), z.number()]).describe("Document ID"),
  data: z.record(z.unknown()).describe("Document data to update"),
  ...DepthMixin,
  ...LocaleMixin,
  fallbackLocale: z.string().optional().describe("Fallback locale code"),
  file: z.string().optional().describe("File URL or base64 for upload"),
});

export const UpdateBulkDocumentsSchema = z.object({
  collection: z.string().describe("Collection slug"),
  where: z.record(z.unknown()).describe("Filter query"),
  data: z.record(z.unknown()).describe("Document data to update"),
  ...DepthMixin,
  ...LocaleMixin,
  fallbackLocale: z.string().optional().describe("Fallback locale code"),
});

export const DeleteDocumentSchema = z.object({
  collection: z.string().describe("Collection slug"),
  id: z.union([z.string(), z.number()]).describe("Document ID"),
});

export const DeleteBulkDocumentsSchema = z.object({
  collection: z.string().describe("Collection slug"),
  where: z.record(z.unknown()).describe("Filter query"),
});

// ─── Globals ──────────────────────────────────────────────────────

export const GetGlobalSchema = z.object({
  slug: z.string().describe("Global slug"),
  ...DepthMixin,
  ...LocaleMixin,
  ...DraftMixin,
  ...SelectMixin,
  ...PopulateMixin,
});

export const UpdateGlobalSchema = z.object({
  slug: z.string().describe("Global slug"),
  data: z.record(z.unknown()).describe("Global data to update"),
  ...DepthMixin,
  ...LocaleMixin,
  fallbackLocale: z.string().optional().describe("Fallback locale code"),
});

// ─── Media ────────────────────────────────────────────────────────

export const UploadMediaSchema = z.object({
  file: z.union([z.string(), z.instanceof(Blob)]).describe("File URL, base64, or Blob"),
  data: z.record(z.unknown()).optional().describe("Additional media metadata"),
});

// ─── Versions ─────────────────────────────────────────────────────

export const ListVersionsSchema = z.object({
  collection: z.string().describe("Collection slug"),
  ...PaginationMixin,
  ...WhereMixin,
  ...DepthMixin,
  ...LocaleMixin,
  ...DraftMixin,
});

export const GetVersionSchema = z.object({
  collection: z.string().describe("Collection slug"),
  id: z.union([z.string(), z.number()]).describe("Version ID"),
  ...DepthMixin,
  ...LocaleMixin,
});

export const RestoreVersionSchema = z.object({
  collection: z.string().describe("Collection slug"),
  id: z.union([z.string(), z.number()]).describe("Version ID to restore"),
});

export const ListGlobalVersionsSchema = z.object({
  slug: z.string().describe("Global slug"),
  ...PaginationMixin,
  ...WhereMixin,
  ...DepthMixin,
  ...LocaleMixin,
  ...DraftMixin,
});

export const GetGlobalVersionSchema = z.object({
  slug: z.string().describe("Global slug"),
  id: z.union([z.string(), z.number()]).describe("Version ID"),
  ...DepthMixin,
  ...LocaleMixin,
});

export const RestoreGlobalVersionSchema = z.object({
  slug: z.string().describe("Global slug"),
  id: z.union([z.string(), z.number()]).describe("Version ID to restore"),
});

// ─── Auth ─────────────────────────────────────────────────────────

export const AuthLoginSchema = z.object({
  collection: z.string().describe("Auth collection slug (e.g., 'users')"),
  email: z.string().email().describe("User email"),
  password: z.string().min(1).describe("User password"),
});

export const AuthMeSchema = z.object({
  collection: z.string().describe("Auth collection slug (e.g., 'users')"),
});

export const AuthRefreshSchema = z.object({
  collection: z.string().describe("Auth collection slug (e.g., 'users')"),
});

export const AuthForgotPasswordSchema = z.object({
  collection: z.string().describe("Auth collection slug (e.g., 'users')"),
  email: z.string().email().describe("User email"),
});

export const AuthResetPasswordSchema = z.object({
  collection: z.string().describe("Auth collection slug (e.g., 'users')"),
  password: z.string().min(1).describe("New password"),
  token: z.string().min(1).describe("Reset password token"),
});

// ─── Generic ──────────────────────────────────────────────────────

export const GenericRequestSchema = z.object({
  path: z.string().describe("API path (e.g., '/api/posts', '/api/globals/header')"),
  method: z.enum(["GET", "POST", "PATCH", "DELETE", "PUT"]).default("GET").describe("HTTP method"),
  query: z.record(z.unknown()).optional().describe("Query parameters"),
  json: z.record(z.unknown()).optional().describe("JSON body"),
  headers: z.record(z.string()).optional().describe("Additional headers"),
});
