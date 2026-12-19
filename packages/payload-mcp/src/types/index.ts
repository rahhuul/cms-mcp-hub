/**
 * Type definitions for Payload CMS REST API
 */

export interface PayloadConfig {
  baseUrl: string;
  apiKey?: string;
  jwt?: string;
  username?: string;
  password?: string;
  collection?: string;
}

export type PayloadCollectionDoc<T = Record<string, unknown>> = {
  id: string | number;
  createdAt: string;
  updatedAt: string;
  _status?: "published" | "draft";
  _locale?: string;
  [key: string]: unknown;
} & T;

export interface PayloadCollectionResponse<T = Record<string, unknown>> {
  docs: PayloadCollectionDoc<T>[];
  totalDocs: number;
  limit: number;
  totalPages: number;
  page: number;
  pagingCounter: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  prevPage: number | null;
  nextPage: number | null;
}

export type PayloadGlobalDoc<T = Record<string, unknown>> = {
  id: string | number;
  createdAt: string;
  updatedAt: string;
  _locale?: string;
  [key: string]: unknown;
} & T;

export type PayloadGlobalResponse<T = Record<string, unknown>> = {
  id: string | number;
  createdAt: string;
  updatedAt: string;
  _locale?: string;
  [key: string]: unknown;
} & T;

export interface PayloadMediaDoc {
  id: string | number;
  filename: string;
  mimeType: string;
  filesize: number;
  width?: number;
  height?: number;
  url: string;
  alt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PayloadAuthLoginResponse {
  token: string;
  user: PayloadCollectionDoc;
  expires: number;
}

export interface PayloadAuthMeResponse {
  user: PayloadCollectionDoc;
  token: string;
  expires: number;
}

export interface PayloadVersionDoc<T = Record<string, unknown>> {
  id: string | number;
  version: {
    createdAt: string;
    parent: string | number;
    parentCollection: string;
    snapshot: T;
  };
  createdAt: string;
  updatedAt: string;
}

export interface PayloadVersionResponse<T = Record<string, unknown>> {
  docs: PayloadVersionDoc<T>[];
  totalDocs: number;
  limit: number;
  totalPages: number;
  page: number;
  pagingCounter: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  prevPage: number | null;
  nextPage: number | null;
}

export interface PayloadQueryParams {
  depth?: number;
  locale?: string;
  fallbackLocale?: string;
  select?: string;
  populate?: string;
  limit?: number;
  page?: number;
  sort?: string;
  where?: Record<string, unknown>;
  draft?: boolean;
  joins?: Record<string, unknown>;
}

export interface PayloadCreateParams<T = Record<string, unknown>> {
  data: T;
  depth?: number;
  locale?: string;
  fallbackLocale?: string;
  file?: string | Blob;
}

export interface PayloadUpdateParams<T = Record<string, unknown>> {
  data: T;
  depth?: number;
  locale?: string;
  fallbackLocale?: string;
  file?: string | Blob;
}

export interface PayloadAuthLoginParams {
  email: string;
  password: string;
}

export interface PayloadAuthForgotPasswordParams {
  email: string;
}

export interface PayloadAuthResetPasswordParams {
  password: string;
  token: string;
}

export interface PayloadAuthVerifyParams {
  token: string;
}
