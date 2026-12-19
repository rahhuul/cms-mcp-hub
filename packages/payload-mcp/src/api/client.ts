/**
 * Payload CMS API Client using @payloadcms/sdk
 * Wraps the Payload REST API for MCP server usage
 */

import { PayloadSDK } from "@payloadcms/sdk";
import { createLogger, type Logger } from "@cmsmcp/shared";
import type {
  PayloadConfig,
  PayloadQueryParams,
  PayloadCreateParams,
  PayloadUpdateParams,
  PayloadCollectionResponse,
  PayloadCollectionDoc,
  PayloadGlobalDoc,
  PayloadMediaDoc,
  PayloadAuthLoginResponse,
  PayloadAuthMeResponse,
  PayloadVersionResponse,
  PayloadVersionDoc,
} from "../types/index.js";

export class PayloadClient {
  private readonly config: PayloadConfig;
  private readonly logger: Logger;
  private sdk: PayloadSDK | null = null;
  private connected = false;
  private authToken: string | null = null;

  constructor(config: PayloadConfig) {
    this.config = config;
    this.logger = createLogger("payload");
  }

  /** Connect to Payload API (initialize SDK) */
  async connect(): Promise<void> {
    if (this.connected && this.sdk) {
      return;
    }

    this.sdk = new PayloadSDK({
      baseURL: this.config.baseUrl,
    });

    // If we have JWT or credentials, authenticate
    if (this.config.jwt) {
      this.authToken = this.config.jwt;
    } else if (this.config.apiKey) {
      this.authToken = this.config.apiKey;
    } else if (this.config.username && this.config.password && this.config.collection) {
      const authResult = await this.login(this.config.collection, {
        email: this.config.username,
        password: this.config.password,
      });
      this.authToken = authResult.token;
    }

    this.connected = true;
    this.logger.info("Payload client connected", { baseUrl: this.config.baseUrl });
  }

  /** Disconnect from Payload API */
  async disconnect(): Promise<void> {
    this.sdk = null;
    this.connected = false;
    this.authToken = null;
    this.logger.info("Payload client disconnected");
  }

  /** Get SDK headers for authenticated requests */
  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (this.authToken) {
      headers.Authorization = `JWT ${this.authToken}`;
    }
    return headers;
  }

  private assertConnected(): PayloadSDK {
    if (!this.sdk || !this.connected) {
      throw new Error("Payload client not connected. Call connect() first.");
    }
    return this.sdk;
  }

  /** Authenticate with username/password */
  async login(collection: string, data: { email: string; password: string }): Promise<PayloadAuthLoginResponse> {
    const sdk = this.assertConnected();
    const result = await sdk.login({ collection, data });
    this.authToken = result.token;
    return result;
  }

  /** Get current authenticated user */
  async me(collection: string): Promise<PayloadAuthMeResponse> {
    const sdk = this.assertConnected();
    return await sdk.me({ collection }, { headers: this.getHeaders() });
  }

  /** Refresh auth token */
  async refreshToken(collection: string): Promise<PayloadAuthLoginResponse> {
    const sdk = this.assertConnected();
    const result = await sdk.refreshToken({ collection }, { headers: this.getHeaders() });
    this.authToken = result.token;
    return result;
  }

  /** Forgot password */
  async forgotPassword(collection: string, data: { email: string }): Promise<{ message: string }> {
    const sdk = this.assertConnected();
    return await sdk.forgotPassword({ collection, data });
  }

  /** Reset password */
  async resetPassword(collection: string, data: { password: string; token: string }): Promise<{ message: string }> {
    const sdk = this.assertConnected();
    return await sdk.resetPassword({ collection, data });
  }

  // ─── Collections ──────────────────────────────────────────────────

  async find<T = Record<string, unknown>>(
    collection: string,
    params?: PayloadQueryParams,
  ): Promise<PayloadCollectionResponse<T>> {
    const sdk = this.assertConnected();
    return await sdk.find({
      collection,
      ...params,
      headers: this.getHeaders(),
    });
  }

  async findByID<T = Record<string, unknown>>(
    collection: string,
    id: string | number,
    params?: Omit<PayloadQueryParams, "where" | "limit" | "page">,
  ): Promise<PayloadCollectionDoc<T>> {
    const sdk = this.assertConnected();
    return await sdk.findByID({
      collection,
      id: String(id),
      ...params,
      headers: this.getHeaders(),
    });
  }

  async count(
    collection: string,
    params?: Pick<PayloadQueryParams, "where" | "draft" | "locale">,
  ): Promise<{ totalDocs: number }> {
    const sdk = this.assertConnected();
    return await sdk.count({
      collection,
      ...params,
      headers: this.getHeaders(),
    });
  }

  async create<T = Record<string, unknown>>(
    collection: string,
    data: Record<string, unknown>,
    params?: Omit<PayloadCreateParams<T>, "data">,
  ): Promise<PayloadCollectionDoc<T>> {
    const sdk = this.assertConnected();
    return await sdk.create({
      collection,
      data,
      ...params,
      headers: this.getHeaders(),
    });
  }

  async update<T = Record<string, unknown>>(
    collection: string,
    id: string | number,
    data: Record<string, unknown>,
    params?: Omit<PayloadUpdateParams<T>, "data">,
  ): Promise<PayloadCollectionDoc<T>> {
    const sdk = this.assertConnected();
    return await sdk.update({
      collection,
      id: String(id),
      data,
      ...params,
      headers: this.getHeaders(),
    });
  }

  async updateBulk<T = Record<string, unknown>>(
    collection: string,
    where: Record<string, unknown>,
    data: Record<string, unknown>,
    params?: Omit<PayloadUpdateParams<T>, "data">,
  ): Promise<PayloadCollectionResponse<T>> {
    const sdk = this.assertConnected();
    return await sdk.update({
      collection,
      where,
      data,
      ...params,
      headers: this.getHeaders(),
    });
  }

  async delete(collection: string, id: string | number): Promise<{ id: string }> {
    const sdk = this.assertConnected();
    return await sdk.delete({
      collection,
      id: String(id),
      headers: this.getHeaders(),
    });
  }

  async deleteBulk(collection: string, where: Record<string, unknown>): Promise<PayloadCollectionResponse> {
    const sdk = this.assertConnected();
    return await sdk.delete({
      collection,
      where,
      headers: this.getHeaders(),
    });
  }

  // ─── Globals ──────────────────────────────────────────────────────

  async findGlobal<T = Record<string, unknown>>(
    slug: string,
    params?: PayloadQueryParams,
  ): Promise<PayloadGlobalDoc<T>> {
    const sdk = this.assertConnected();
    return await sdk.findGlobal({
      slug,
      ...params,
      headers: this.getHeaders(),
    });
  }

  async updateGlobal<T = Record<string, unknown>>(
    slug: string,
    data: Record<string, unknown>,
    params?: PayloadQueryParams,
  ): Promise<PayloadGlobalDoc<T>> {
    const sdk = this.assertConnected();
    return await sdk.updateGlobal({
      slug,
      data,
      ...params,
      headers: this.getHeaders(),
    });
  }

  // ─── Media ────────────────────────────────────────────────────────

  async uploadMedia(file: Blob | string, data?: Record<string, unknown>): Promise<PayloadMediaDoc[]> {
    const sdk = this.assertConnected();
    return await sdk.create({
      collection: "media",
      file: file as unknown as Parameters<typeof sdk.create>[0]["file"],
      data: data || {},
      headers: this.getHeaders(),
    });
  }

  // ─── Versions ─────────────────────────────────────────────────────

  async findVersions<T = Record<string, unknown>>(
    collection: string,
    params?: PayloadQueryParams,
  ): Promise<PayloadVersionResponse<T>> {
    const sdk = this.assertConnected();
    return await sdk.findVersions({
      collection,
      ...params,
      headers: this.getHeaders(),
    });
  }

  async findVersionByID<T = Record<string, unknown>>(
    collection: string,
    id: string | number,
    params?: Omit<PayloadQueryParams, "where" | "limit" | "page">,
  ): Promise<PayloadVersionDoc<T>> {
    const sdk = this.assertConnected();
    return await sdk.findVersionByID({
      collection,
      id: String(id),
      ...params,
      headers: this.getHeaders(),
    });
  }

  async restoreVersion(collection: string, id: string | number): Promise<PayloadCollectionDoc> {
    const sdk = this.assertConnected();
    return await sdk.restoreVersion({
      collection,
      id: String(id),
      headers: this.getHeaders(),
    });
  }

  async findGlobalVersions<T = Record<string, unknown>>(
    slug: string,
    params?: PayloadQueryParams,
  ): Promise<PayloadVersionResponse<T>> {
    const sdk = this.assertConnected();
    return await sdk.findGlobalVersions({
      slug,
      ...params,
      headers: this.getHeaders(),
    });
  }

  async findGlobalVersionByID<T = Record<string, unknown>>(
    slug: string,
    id: string | number,
  ): Promise<PayloadVersionDoc<T>> {
    const sdk = this.assertConnected();
    return await sdk.findGlobalVersionByID({
      slug,
      id: String(id),
      headers: this.getHeaders(),
    });
  }

  async restoreGlobalVersion(slug: string, id: string | number): Promise<PayloadGlobalDoc> {
    const sdk = this.assertConnected();
    return await sdk.restoreGlobalVersion({
      slug,
      id: String(id),
      headers: this.getHeaders(),
    });
  }

  // ─── Generic request for custom endpoints ─────────────────────────

  async request<T = unknown>(
    path: string,
    options?: RequestInit & { json?: unknown; query?: Record<string, unknown> },
  ): Promise<T> {
    const sdk = this.assertConnected();
    return await sdk.request(path, options);
  }
}
