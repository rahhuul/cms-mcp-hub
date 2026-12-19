/**
 * Yoast SEO API Client
 * Wraps the WordPress REST API with Yoast SEO extensions for MCP server usage
 */

import { createLogger, type Logger, ApiClient } from "@cmsmcp/shared";
import type { YoastConfig } from "../types/index.js";

export class YoastClient {
  private readonly config: YoastConfig;
  private readonly logger: Logger;
  private readonly apiClient: ApiClient;
  private connected = false;

  constructor(config: YoastConfig) {
    this.config = config;
    this.logger = createLogger("yoast");

    const baseUrl = `${config.siteUrl.replace(/\/+$/, "")}/wp-json`;

    this.apiClient = new ApiClient(
      {
        baseUrl,
        headers: {
          "Content-Type": "application/json",
        },
        maxRetries: 3,
        rateLimitPerSecond: 10,
        timeoutMs: 30_000,
      },
      this.logger,
    );

    // Set auth if provided
    if (config.accessToken) {
      this.apiClient.setDefaultHeader("Authorization", `Bearer ${config.accessToken}`);
    } else if (config.username && config.password) {
      const auth = Buffer.from(`${config.username}:${config.password}`).toString("base64");
      this.apiClient.setDefaultHeader("Authorization", `Basic ${auth}`);
    }
  }

  /** Connect to Yoast API (validates connection) */
  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }

    // Validate connection by fetching site info
    await this.apiClient.get("yoast/v1/get_head?url=/", {
      method: "GET",
    });

    this.connected = true;
    this.logger.info("Yoast client connected", { siteUrl: this.config.siteUrl });
  }

  /** Disconnect from Yoast API */
  async disconnect(): Promise<void> {
    this.connected = false;
    this.logger.info("Yoast client disconnected");
  }

  private assertConnected(): void {
    if (!this.connected) {
      throw new Error("Yoast client not connected. Call connect() first.");
    }
  }

  // ─── SEO Head (URL-based) ────────────────────────────────────────

  /**
   * Get SEO metadata for any URL using Yoast's get_head endpoint
   * This is the primary Yoast SEO REST API endpoint
   */
  async getSeoHead(url: string): Promise<{
    html: string;
    json: Record<string, unknown>;
    status: number;
  }> {
    this.assertConnected();
    const encodedUrl = encodeURIComponent(url);
    const response = await this.apiClient.get<{
      html: string;
      json: Record<string, unknown>;
      status: number;
    }>(`yoast/v1/get_head?url=${encodedUrl}`, {
      method: "GET",
    });
    return response;
  }

  // ─── Posts (with Yoast SEO metadata) ─────────────────────────────

  async listPosts(params?: {
    page?: number;
    per_page?: number;
    search?: string;
    orderby?: string;
    order?: "asc" | "desc";
    status?: string;
    categories?: string;
    tags?: string;
    author?: string;
    _fields?: string;
  }): Promise<{ items: Array<Record<string, unknown>>; total: number; page: number; per_page: number }> {
    this.assertConnected();
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) query.set(key, String(value));
      });
    }
    const queryString = query.toString() ? `?${query.toString()}` : "";
    const response = await this.apiClient.get<{
      items: Array<Record<string, unknown>>;
      total: number;
      page: number;
      per_page: number;
    }>(`wp/v2/posts${queryString}`, { method: "GET" });
    return response;
  }

  async getPost(postId: number, fields?: string): Promise<Record<string, unknown>> {
    this.assertConnected();
    const queryString = fields ? `?_fields=${fields}` : "";
    const response = await this.apiClient.get<Record<string, unknown>>(`wp/v2/posts/${postId}${queryString}`, {
      method: "GET",
    });
    return response;
  }

  async createPost(data: {
    title: string;
    content: string;
    status?: "publish" | "draft" | "pending" | "private";
    categories?: number[];
    tags?: number[];
    meta?: Record<string, string>;
  }): Promise<Record<string, unknown>> {
    this.assertConnected();
    const response = await this.apiClient.post<Record<string, unknown>>("wp/v2/posts", data, { method: "POST" });
    return response;
  }

  async updatePost(
    postId: number,
    data: {
      title?: string;
      content?: string;
      status?: "publish" | "draft" | "pending" | "private";
      categories?: number[];
      tags?: number[];
      meta?: Record<string, string>;
    },
  ): Promise<Record<string, unknown>> {
    this.assertConnected();
    const response = await this.apiClient.put<Record<string, unknown>>(`wp/v2/posts/${postId}`, data, {
      method: "PUT",
    });
    return response;
  }

  async deletePost(postId: number, force = true): Promise<void> {
    this.assertConnected();
    await this.apiClient.delete(`wp/v2/posts/${postId}?force=${force}`);
  }

  // ─── Yoast Post Meta (via WordPress REST API meta property) ──────

  /**
   * Get Yoast SEO post meta for a post
   * Available from Yoast SEO 29.0+ via the meta property
   */
  async getPostMeta(postId: number): Promise<Record<string, string>> {
    const post = await this.getPost(postId, "id,meta");
    return (post.meta as Record<string, string>) || {};
  }

  /**
   * Update Yoast SEO post meta for a post
   * Available from Yoast SEO 29.0+ via the meta property
   */
  async updatePostMeta(postId: number, meta: Record<string, string>): Promise<Record<string, unknown>> {
    return this.updatePost(postId, { meta });
  }

  // ─── Categories & Tags (Taxonomies) ──────────────────────────────

  async listCategories(params?: {
    page?: number;
    per_page?: number;
    search?: string;
    orderby?: string;
    order?: "asc" | "desc";
    hide_empty?: boolean;
  }): Promise<Array<Record<string, unknown>>> {
    this.assertConnected();
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) query.set(key, String(value));
      });
    }
    const queryString = query.toString() ? `?${query.toString()}` : "";
    return this.apiClient.get<Array<Record<string, unknown>>>(`wp/v2/categories${queryString}`, { method: "GET" });
  }

  async getCategory(categoryId: number): Promise<Record<string, unknown>> {
    this.assertConnected();
    return this.apiClient.get<Record<string, unknown>>(`wp/v2/categories/${categoryId}`, { method: "GET" });
  }

  async listTags(params?: {
    page?: number;
    per_page?: number;
    search?: string;
    orderby?: string;
    order?: "asc" | "desc";
    hide_empty?: boolean;
  }): Promise<Array<Record<string, unknown>>> {
    this.assertConnected();
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) query.set(key, String(value));
      });
    }
    const queryString = query.toString() ? `?${query.toString()}` : "";
    return this.apiClient.get<Array<Record<string, unknown>>>(`wp/v2/tags${queryString}`, { method: "GET" });
  }

  // ─── Users ────────────────────────────────────────────────────────

  async listUsers(params?: {
    page?: number;
    per_page?: number;
    search?: string;
    orderby?: string;
    order?: "asc" | "desc";
    who?: "authors";
  }): Promise<Array<Record<string, unknown>>> {
    this.assertConnected();
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) query.set(key, String(value));
      });
    }
    const queryString = query.toString() ? `?${query.toString()}` : "";
    return this.apiClient.get<Array<Record<string, unknown>>>(`wp/v2/users${queryString}`, { method: "GET" });
  }

  async getUser(userId: number): Promise<Record<string, unknown>> {
    this.assertConnected();
    return this.apiClient.get<Record<string, unknown>>(`wp/v2/users/${userId}`, { method: "GET" });
  }

  // ─── Site Info ────────────────────────────────────────────────────

  async getSiteInfo(): Promise<Record<string, unknown>> {
    this.assertConnected();
    return this.apiClient.get<Record<string, unknown>>("wp/v2/", { method: "GET" });
  }

  // ─── Generic Request ─────────────────────────────────────────────

  async request(
    method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH",
    path: string,
    data?: unknown,
    queryParams?: Record<string, string>,
  ): Promise<unknown> {
    this.assertConnected();
    const query = new URLSearchParams();
    if (queryParams) {
      Object.entries(queryParams).forEach(([key, value]) => query.set(key, value));
    }
    const queryString = query.toString() ? `?${query.toString()}` : "";
    const fullPath = `${path}${queryString}`;

    let response;
    switch (method) {
      case "GET":
        response = await this.apiClient.get<unknown>(fullPath, { method: "GET" });
        break;
      case "POST":
        response = await this.apiClient.post<unknown>(fullPath, data, { method: "POST" });
        break;
      case "PUT":
        response = await this.apiClient.put<unknown>(fullPath, data, { method: "PUT" });
        break;
      case "DELETE":
        response = await this.apiClient.delete<unknown>(fullPath, { method: "DELETE" });
        break;
      case "PATCH":
        response = await this.apiClient.request<unknown>(fullPath, { method: "PATCH", body: data });
        break;
      default:
        throw new Error(`Unsupported method: ${method}`);
    }
    return response;
  }
}
