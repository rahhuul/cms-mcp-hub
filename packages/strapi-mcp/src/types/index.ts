/**
 * Type definitions for Strapi REST API
 */

export interface StrapiConfig {
  baseUrl: string;
  apiToken: string;
}

export interface StrapiDocument<T = Record<string, unknown>> {
  id: number;
  documentId: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  locale?: string;
  attributes: T;
}

export interface StrapiCollectionResponse<T = Record<string, unknown>> {
  data: StrapiDocument<T>[];
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

export interface StrapiSingleResponse<T = Record<string, unknown>> {
  data: StrapiDocument<T> | null;
  meta: Record<string, unknown>;
  error?: {
    status: number;
    name: string;
    message: string;
    details: Record<string, unknown>;
  };
}

export interface StrapiUploadFile {
  id: number;
  documentId: string;
  name: string;
  alternativeText?: string;
  caption?: string;
  width?: number;
  height?: number;
  formats?: Record<string, StrapiUploadFormat>;
  hash: string;
  ext: string;
  mime: string;
  size: number;
  url: string;
  previewUrl?: string;
  provider: string;
  providerMetadata?: Record<string, unknown>;
  folderPath?: string;
  folderId?: number;
  createdAt: string;
  updatedAt: string;
}

export interface StrapiUploadFormat {
  name: string;
  hash: string;
  ext: string;
  mime: string;
  path?: string;
  width: number;
  height: number;
  size: number;
  sizeInBytes: number;
  url: string;
}

export interface StrapiUploadFolder {
  id: number;
  documentId: string;
  name: string;
  path: string;
  namePath: string;
  parent?: {
    id: number;
    documentId: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface StrapiUploadResponse {
  id: number;
  documentId: string;
  name: string;
  alternativeText?: string;
  caption?: string;
  width?: number;
  height?: number;
  formats?: Record<string, StrapiUploadFormat>;
  hash: string;
  ext: string;
  mime: string;
  size: number;
  url: string;
  previewUrl?: string;
  provider: string;
  providerMetadata?: Record<string, unknown>;
  folderPath?: string;
  folderId?: number;
  createdAt: string;
  updatedAt: string;
}

export interface StrapiQueryParams {
  sort?: string | string[];
  filters?: Record<string, unknown>;
  populate?: string | Record<string, unknown>;
  fields?: string[];
  locale?: string;
  status?: "published" | "draft";
  publicationFilter?: string;
  pagination?: {
    page?: number;
    pageSize?: number;
    start?: number;
    limit?: number;
    withCount?: boolean;
  };
  _q?: string;
}

export interface StrapiCreateParams<T = Record<string, unknown>> {
  data: T;
  status?: "published" | "draft";
}

export interface StrapiUpdateParams<T = Record<string, unknown>> {
  data: T;
  status?: "published" | "draft";
}

export interface StrapiContentTypeSchema {
  uid: string;
  pluralName: string;
  singularName: string;
  displayName: string;
  description?: string;
  attributes: Record<string, StrapiAttribute>;
  draftAndPublish: boolean;
  pluginOptions?: Record<string, unknown>;
}

export interface StrapiAttribute {
  type: string;
  required?: boolean;
  unique?: boolean;
  configurable?: boolean;
  private?: boolean;
  default?: unknown;
  minLength?: number;
  maxLength?: number;
  format?: string;
  enum?: string[];
  relation?: string;
  target?: string;
  targetAttribute?: string;
  inversedBy?: string;
  mappable?: boolean;
  component?: string;
  repeatable?: boolean;
  mediaType?: string[];
  multiple?: boolean;
  module?: string;
}

export interface StrapiUser {
  id: number;
  documentId: string;
  username: string;
  email: string;
  provider: string;
  confirmed: boolean;
  blocked: boolean;
  role?: {
    id: number;
    documentId: string;
    name: string;
    description?: string;
    type: string;
  };
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface StrapiRole {
  id: number;
  documentId: string;
  name: string;
  description?: string;
  type: string;
  permissions?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface StrapiApiToken {
  id: number;
  documentId: string;
  name: string;
  description?: string;
  type: "read-only" | "full-access" | "custom";
  accessKey?: string;
  lastUsedAt?: string;
  expiresAt?: string;
  lifespan?: number;
  permissions?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}
