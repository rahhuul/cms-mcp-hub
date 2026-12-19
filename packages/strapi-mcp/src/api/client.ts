/**
 * Strapi API Client using @strapi/client package
 * Wraps the Strapi REST API for MCP server usage
 */

import { strapi } from "@strapi/client";
import { createLogger, type Logger } from "@cmsmcp/shared";
import type {
  StrapiConfig,
  StrapiQueryParams,
  StrapiCollectionResponse,
  StrapiSingleResponse,
  StrapiUploadFile,
  StrapiUploadFolder,
  StrapiUploadResponse,
  StrapiContentTypeSchema,
  StrapiUser,
  StrapiRole,
  StrapiApiToken,
} from "../types/index.js";

export class StrapiClient {
  private readonly config: StrapiConfig;
  private readonly logger: Logger;
  private sdkClient: ReturnType<typeof strapi> | null = null;
  private connected = false;

  constructor(config: StrapiConfig) {
    this.config = config;
    this.logger = createLogger("strapi");
  }

  /** Connect to Strapi API */
  async connect(): Promise<void> {
    if (this.connected && this.sdkClient) {
      return;
    }

    this.sdkClient = strapi({
      baseURL: this.config.baseUrl,
      auth: this.config.apiToken,
    });
    this.connected = true;
    this.logger.info("Strapi client connected", { baseUrl: this.config.baseUrl });
  }

  /** Disconnect from Strapi API */
  async disconnect(): Promise<void> {
    this.sdkClient = null;
    this.connected = false;
    this.logger.info("Strapi client disconnected");
  }

  /** Ensure connected before operations */
  private assertConnected(): ReturnType<typeof strapi> {
    if (!this.sdkClient || !this.connected) {
      throw new Error("Strapi client not connected. Call connect() first.");
    }
    return this.sdkClient;
  }

  // ─── Collection Types ────────────────────────────────────────────

  async findDocuments(collectionUid: string, params?: StrapiQueryParams): Promise<StrapiCollectionResponse> {
    const client = this.assertConnected();
    const collection = client.collection(collectionUid);
    return await collection.find(params as unknown);
  }

  async findOneDocument(
    collectionUid: string,
    documentId: string,
    params?: StrapiQueryParams,
  ): Promise<StrapiSingleResponse> {
    const client = this.assertConnected();
    const collection = client.collection(collectionUid);
    return await collection.findOne(documentId, params as unknown);
  }

  async createDocument<T = Record<string, unknown>>(
    collectionUid: string,
    data: T,
    params?: StrapiQueryParams,
  ): Promise<StrapiSingleResponse> {
    const client = this.assertConnected();
    const collection = client.collection(collectionUid);
    return await collection.create(data, params as unknown);
  }

  async updateDocument<T = Record<string, unknown>>(
    collectionUid: string,
    documentId: string,
    data: T,
    params?: StrapiQueryParams,
  ): Promise<StrapiSingleResponse> {
    const client = this.assertConnected();
    const collection = client.collection(collectionUid);
    return await collection.update(documentId, data, params as unknown);
  }

  async deleteDocument(collectionUid: string, documentId: string, params?: StrapiQueryParams): Promise<void> {
    const client = this.assertConnected();
    const collection = client.collection(collectionUid);
    await collection.delete(documentId, params as unknown);
  }

  // ─── Single Types ────────────────────────────────────────────────

  async findSingleType(singleTypeUid: string, params?: StrapiQueryParams): Promise<StrapiSingleResponse> {
    const client = this.assertConnected();
    const single = client.single(singleTypeUid);
    return await single.find(params as unknown);
  }

  async updateSingleType<T = Record<string, unknown>>(
    singleTypeUid: string,
    data: T,
    params?: StrapiQueryParams,
  ): Promise<StrapiSingleResponse> {
    const client = this.assertConnected();
    const single = client.single(singleTypeUid);
    return await single.update(data, params as unknown);
  }

  async deleteSingleType(singleTypeUid: string, params?: StrapiQueryParams): Promise<void> {
    const client = this.assertConnected();
    const single = client.single(singleTypeUid);
    await single.delete(params as unknown);
  }

  // ─── Media Library (Files) ───────────────────────────────────────

  async findFiles(params?: {
    filters?: Record<string, unknown>;
    sort?: string[];
    pagination?: { page?: number; pageSize?: number; start?: number; limit?: number; withCount?: boolean };
  }): Promise<StrapiUploadFile[]> {
    const client = this.assertConnected();
    return await client.files.find(params as unknown);
  }

  async findOneFile(fileId: string | number): Promise<StrapiUploadFile> {
    const client = this.assertConnected();
    return await client.files.findOne(fileId);
  }

  async updateFile(
    fileId: string | number,
    fileInfo: {
      name?: string;
      alternativeText?: string;
      caption?: string;
      focalPoint?: { x: number; y: number };
    },
  ): Promise<StrapiUploadFile> {
    const client = this.assertConnected();
    return await client.files.update(fileId, fileInfo);
  }

  async uploadFile(
    file: Buffer | Blob,
    options: {
      filename?: string;
      mimetype?: string;
      fileInfo?: {
        name?: string;
        alternativeText?: string;
        caption?: string;
      };
      folder?: number;
    },
  ): Promise<StrapiUploadResponse[]> {
    const client = this.assertConnected();
    return await client.files.upload(
      file as unknown as Parameters<typeof client.files.upload>[0],
      options as unknown as Parameters<typeof client.files.upload>[1],
    );
  }

  async deleteFile(fileId: string | number): Promise<StrapiUploadResponse> {
    const client = this.assertConnected();
    return await client.files.delete(fileId);
  }

  // ─── Folders ──────────────────────────────────────────────────────

  async findFolders(params?: {
    filters?: Record<string, unknown>;
    sort?: string[];
    pagination?: { page?: number; pageSize?: number; start?: number; limit?: number; withCount?: boolean };
  }): Promise<StrapiUploadFolder[]> {
    const client = this.assertConnected();
    // Use the generic fetch for folders endpoint
    const response = await client.fetch("/upload/folders", {
      method: "GET",
      query: params,
    });
    return response.data;
  }

  async findOneFolder(folderId: string | number): Promise<StrapiUploadFolder> {
    const client = this.assertConnected();
    const response = await client.fetch(`/upload/folders/${folderId}`, {
      method: "GET",
    });
    return response.data;
  }

  // ─── Content-Type Builder ─────────────────────────────────────────

  async getContentTypeSchemas(): Promise<StrapiContentTypeSchema[]> {
    const client = this.assertConnected();
    // Use the generic fetch for content-type builder endpoint
    const response = await client.fetch("/content-type-builder/content-types", {
      method: "GET",
    });
    return response.data;
  }

  async getContentTypeSchema(uid: string): Promise<StrapiContentTypeSchema> {
    const client = this.assertConnected();
    const response = await client.fetch(`/content-type-builder/content-types/${uid}`, {
      method: "GET",
    });
    return response.data;
  }

  // ─── Users & Permissions ──────────────────────────────────────────

  async findUsers(params?: StrapiQueryParams): Promise<StrapiCollectionResponse<StrapiUser>> {
    const client = this.assertConnected();
    const response = await client.fetch("/users", {
      method: "GET",
      query: params,
    });
    return response;
  }

  async findOneUser(userId: string | number, params?: StrapiQueryParams): Promise<StrapiSingleResponse<StrapiUser>> {
    const client = this.assertConnected();
    const response = await client.fetch(`/users/${userId}`, {
      method: "GET",
      query: params,
    });
    return response;
  }

  async findRoles(params?: StrapiQueryParams): Promise<StrapiCollectionResponse<StrapiRole>> {
    const client = this.assertConnected();
    const response = await client.fetch("/admin/roles", {
      method: "GET",
      query: params,
    });
    return response;
  }

  async findApiTokens(params?: StrapiQueryParams): Promise<StrapiCollectionResponse<StrapiApiToken>> {
    const client = this.assertConnected();
    const response = await client.fetch("/api-tokens", {
      method: "GET",
      query: params,
    });
    return response;
  }

  // ─── Generic fetch for custom endpoints ──────────────────────────

  async fetch<T = unknown>(path: string, options?: RequestInit & { query?: Record<string, unknown> }): Promise<T> {
    const client = this.assertConnected();
    return await client.fetch(path, options as unknown as Parameters<typeof client.fetch>[1]);
  }
}
