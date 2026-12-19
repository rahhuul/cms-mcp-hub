/**
 * Webflow API Client
 * Wraps the Webflow Data API v2 for MCP server usage
 */

import { createLogger, type Logger, ApiClient } from "@cmsmcp/shared";
import type {
  WebflowConfig,
  WebflowCollection,
  WebflowField,
  WebflowCollectionItem,
  WebflowCollectionItemCreate,
  WebflowCollectionItemUpdate,
  WebflowCollectionItemDelete,
  WebflowPublishRequest,
  WebflowUnpublishRequest,
  WebflowSite,
  WebflowLocale,
  WebflowAsset,
  WebflowAssetFolder,
  WebflowForm,
  WebflowFormSubmission,
  WebflowWebhook,
  WebflowProduct,
  WebflowOrder,
  WebflowPaginatedResponse,
} from "../types/index.js";

const DEFAULT_BASE_URL = "https://api.webflow.com/v2";

export class WebflowClient {
  private readonly config: WebflowConfig;
  private readonly logger: Logger;
  private readonly apiClient: ApiClient;
  private connected = false;

  constructor(config: WebflowConfig) {
    this.config = {
      baseUrl: DEFAULT_BASE_URL,
      ...config,
    };
    this.logger = createLogger("webflow");

    this.apiClient = new ApiClient(
      {
        baseUrl: this.config.baseUrl,
        headers: {
          Authorization: `Bearer ${this.config.apiToken}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        maxRetries: 3,
        rateLimitPerSecond: 60,
        timeoutMs: 30_000,
      },
      this.logger,
    );
  }

  /** Connect to Webflow API (validates token) */
  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }

    // Validate connection by fetching sites
    await this.apiClient.request<{ sites: WebflowSite[] }>("sites", {
      method: "GET",
    });

    this.connected = true;
    this.logger.info("Webflow client connected", { baseUrl: this.config.baseUrl });
  }

  /** Disconnect from Webflow API */
  async disconnect(): Promise<void> {
    this.connected = false;
    this.logger.info("Webflow client disconnected");
  }

  private assertConnected(): void {
    if (!this.connected) {
      throw new Error("Webflow client not connected. Call connect() first.");
    }
  }

  // ─── Sites ────────────────────────────────────────────────────────

  async listSites(): Promise<WebflowSite[]> {
    this.assertConnected();
    const response = await this.apiClient.request<{ sites: WebflowSite[] }>("sites", {
      method: "GET",
    });
    return response.sites;
  }

  async getSite(siteId: string): Promise<WebflowSite> {
    this.assertConnected();
    return await this.apiClient.request<WebflowSite>(`sites/${siteId}`, {
      method: "GET",
    });
  }

  // ─── Collections ──────────────────────────────────────────────────

  async listCollections(siteId: string, params?: { limit?: number; offset?: number }): Promise<WebflowCollection[]> {
    this.assertConnected();
    const query = new URLSearchParams();
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.offset) query.set("offset", String(params.offset));

    const response = await this.apiClient.request<{ collections: WebflowCollection[] }>(
      `sites/${siteId}/collections?${query.toString()}`,
      { method: "GET" },
    );
    return response.collections;
  }

  async getCollection(siteId: string, collectionId: string): Promise<WebflowCollection> {
    this.assertConnected();
    return await this.apiClient.request<WebflowCollection>(`sites/${siteId}/collections/${collectionId}`, {
      method: "GET",
    });
  }

  async createCollection(
    siteId: string,
    data: {
      name: string;
      slug: string;
      singularName: string;
      description?: string;
      fields?: WebflowField[];
    },
  ): Promise<WebflowCollection> {
    this.assertConnected();
    return await this.apiClient.request<WebflowCollection>(`sites/${siteId}/collections`, {
      method: "POST",
      body: data,
    });
  }

  async deleteCollection(siteId: string, collectionId: string): Promise<void> {
    this.assertConnected();
    await this.apiClient.request<void>(`sites/${siteId}/collections/${collectionId}`, {
      method: "DELETE",
    });
  }

  // ─── Collection Fields ────────────────────────────────────────────

  async createField(
    siteId: string,
    collectionId: string,
    data: {
      name: string;
      slug: string;
      type: string;
      isRequired?: boolean;
      helpText?: string;
      defaultValue?: string;
      validation?: Record<string, unknown>;
      options?: Array<{ name: string; slug: string; color?: string }>;
      referenceCollectionId?: string;
      referenceFieldId?: string;
    },
  ): Promise<WebflowField> {
    this.assertConnected();
    return await this.apiClient.request<WebflowField>(`sites/${siteId}/collections/${collectionId}/fields`, {
      method: "POST",
      body: data,
    });
  }

  async updateField(
    siteId: string,
    collectionId: string,
    fieldId: string,
    data: {
      name?: string;
      slug?: string;
      isRequired?: boolean;
      helpText?: string;
      defaultValue?: string;
      validation?: Record<string, unknown>;
      options?: Array<{ name: string; slug: string; color?: string }>;
    },
  ): Promise<WebflowField> {
    this.assertConnected();
    return await this.apiClient.request<WebflowField>(`sites/${siteId}/collections/${collectionId}/fields/${fieldId}`, {
      method: "PATCH",
      body: data,
    });
  }

  async deleteField(siteId: string, collectionId: string, fieldId: string): Promise<void> {
    this.assertConnected();
    await this.apiClient.request<void>(`sites/${siteId}/collections/${collectionId}/fields/${fieldId}`, {
      method: "DELETE",
    });
  }

  // ─── Collection Items (Staged) ────────────────────────────────────

  async listItems(
    siteId: string,
    collectionId: string,
    params?: { limit?: number; offset?: number; localeId?: string; archived?: boolean },
  ): Promise<WebflowPaginatedResponse<WebflowCollectionItem>> {
    this.assertConnected();
    const query = new URLSearchParams();
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.offset) query.set("offset", String(params.offset));
    if (params?.localeId) query.set("cmsLocaleId", params.localeId);
    if (params?.archived !== undefined) query.set("archived", String(params.archived));

    const response = await this.apiClient.request<WebflowPaginatedResponse<WebflowCollectionItem>>(
      `sites/${siteId}/collections/${collectionId}/items?${query.toString()}`,
      { method: "GET" },
    );
    return response;
  }

  async getItem(
    siteId: string,
    collectionId: string,
    itemId: string,
    localeId?: string,
  ): Promise<WebflowCollectionItem> {
    this.assertConnected();
    const query = localeId ? `?cmsLocaleId=${localeId}` : "";
    return await this.apiClient.request<WebflowCollectionItem>(
      `sites/${siteId}/collections/${collectionId}/items/${itemId}${query}`,
      { method: "GET" },
    );
  }

  async createItems(
    siteId: string,
    collectionId: string,
    items: WebflowCollectionItemCreate[],
    skipInvalidFiles = true,
  ): Promise<{ items: WebflowCollectionItem[] }> {
    this.assertConnected();
    const query = new URLSearchParams();
    query.set("skipInvalidFiles", String(skipInvalidFiles));

    return await this.apiClient.request<{ items: WebflowCollectionItem[] }>(
      `sites/${siteId}/collections/${collectionId}/items/insert?${query.toString()}`,
      { method: "POST", body: { items } },
    );
  }

  async updateItems(
    siteId: string,
    collectionId: string,
    items: WebflowCollectionItemUpdate[],
  ): Promise<{ items: WebflowCollectionItem[] }> {
    this.assertConnected();
    return await this.apiClient.request<{ items: WebflowCollectionItem[] }>(
      `sites/${siteId}/collections/${collectionId}/items`,
      { method: "PATCH", body: { items } },
    );
  }

  async deleteItems(siteId: string, collectionId: string, items: WebflowCollectionItemDelete[]): Promise<void> {
    this.assertConnected();
    await this.apiClient.request<void>(`sites/${siteId}/collections/${collectionId}/items`, {
      method: "DELETE",
      body: { items },
    });
  }

  async publishItems(
    siteId: string,
    collectionId: string,
    request: WebflowPublishRequest,
  ): Promise<{ items: WebflowCollectionItem[] }> {
    this.assertConnected();
    return await this.apiClient.request<{ items: WebflowCollectionItem[] }>(
      `sites/${siteId}/collections/${collectionId}/items/publish`,
      { method: "POST", body: request },
    );
  }

  // ─── Collection Items (Live) ──────────────────────────────────────

  async listLiveItems(
    siteId: string,
    collectionId: string,
    params?: { limit?: number; offset?: number; localeId?: string },
  ): Promise<WebflowPaginatedResponse<WebflowCollectionItem>> {
    this.assertConnected();
    const query = new URLSearchParams();
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.offset) query.set("offset", String(params.offset));
    if (params?.localeId) query.set("cmsLocaleId", params.localeId);

    const response = await this.apiClient.request<WebflowPaginatedResponse<WebflowCollectionItem>>(
      `sites/${siteId}/collections/${collectionId}/items/live?${query.toString()}`,
      { method: "GET" },
    );
    return response;
  }

  async getLiveItem(
    siteId: string,
    collectionId: string,
    itemId: string,
    localeId?: string,
  ): Promise<WebflowCollectionItem> {
    this.assertConnected();
    const query = localeId ? `?cmsLocaleId=${localeId}` : "";
    return await this.apiClient.request<WebflowCollectionItem>(
      `sites/${siteId}/collections/${collectionId}/items/${itemId}/live${query}`,
      { method: "GET" },
    );
  }

  async createLiveItems(
    siteId: string,
    collectionId: string,
    items: WebflowCollectionItemCreate[],
  ): Promise<{ items: WebflowCollectionItem[] }> {
    this.assertConnected();
    return await this.apiClient.request<{ items: WebflowCollectionItem[] }>(
      `sites/${siteId}/collections/${collectionId}/items/live`,
      { method: "POST", body: { items } },
    );
  }

  async updateLiveItems(
    siteId: string,
    collectionId: string,
    items: WebflowCollectionItemUpdate[],
  ): Promise<{ items: WebflowCollectionItem[] }> {
    this.assertConnected();
    return await this.apiClient.request<{ items: WebflowCollectionItem[] }>(
      `sites/${siteId}/collections/${collectionId}/items/live`,
      { method: "PATCH", body: { items } },
    );
  }

  async unpublishItems(
    siteId: string,
    collectionId: string,
    request: WebflowUnpublishRequest,
  ): Promise<{ items: WebflowCollectionItem[] }> {
    this.assertConnected();
    return await this.apiClient.request<{ items: WebflowCollectionItem[] }>(
      `sites/${siteId}/collections/${collectionId}/items/live`,
      { method: "DELETE", body: request },
    );
  }

  // ─── Locales ──────────────────────────────────────────────────────

  async listLocales(siteId: string): Promise<WebflowLocale[]> {
    this.assertConnected();
    const response = await this.apiClient.request<{ locales: WebflowLocale[] }>(`sites/${siteId}/locales`, {
      method: "GET",
    });
    return response.locales;
  }

  // ─── Assets ───────────────────────────────────────────────────────

  async listAssets(
    siteId: string,
    params?: { limit?: number; offset?: number; folderId?: string },
  ): Promise<WebflowAsset[]> {
    this.assertConnected();
    const query = new URLSearchParams();
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.offset) query.set("offset", String(params.offset));
    if (params?.folderId) query.set("folderId", params.folderId);

    const response = await this.apiClient.request<{ assets: WebflowAsset[] }>(
      `sites/${siteId}/assets?${query.toString()}`,
      { method: "GET" },
    );
    return response.assets;
  }

  async getAsset(siteId: string, assetId: string): Promise<WebflowAsset> {
    this.assertConnected();
    return await this.apiClient.request<WebflowAsset>(`sites/${siteId}/assets/${assetId}`, { method: "GET" });
  }

  async listAssetFolders(siteId: string): Promise<WebflowAssetFolder[]> {
    this.assertConnected();
    const response = await this.apiClient.request<{ folders: WebflowAssetFolder[] }>(`sites/${siteId}/asset-folders`, {
      method: "GET",
    });
    return response.folders;
  }

  // ─── Forms ────────────────────────────────────────────────────────

  async listForms(siteId: string): Promise<WebflowForm[]> {
    this.assertConnected();
    const response = await this.apiClient.request<{ forms: WebflowForm[] }>(`sites/${siteId}/forms`, { method: "GET" });
    return response.forms;
  }

  async listFormSubmissions(
    siteId: string,
    formId: string,
    params?: { limit?: number; offset?: number },
  ): Promise<WebflowFormSubmission[]> {
    this.assertConnected();
    const query = new URLSearchParams();
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.offset) query.set("offset", String(params.offset));

    const response = await this.apiClient.request<{ submissions: WebflowFormSubmission[] }>(
      `sites/${siteId}/forms/${formId}/submissions?${query.toString()}`,
      { method: "GET" },
    );
    return response.submissions;
  }

  // ─── Webhooks ─────────────────────────────────────────────────────

  async listWebhooks(siteId: string): Promise<WebflowWebhook[]> {
    this.assertConnected();
    const response = await this.apiClient.request<{ webhooks: WebflowWebhook[] }>(`sites/${siteId}/webhooks`, {
      method: "GET",
    });
    return response.webhooks;
  }

  async createWebhook(
    siteId: string,
    data: {
      triggerType: string;
      url: string;
      description?: string;
      filter?: Record<string, unknown>;
    },
  ): Promise<WebflowWebhook> {
    this.assertConnected();
    return await this.apiClient.request<WebflowWebhook>(`sites/${siteId}/webhooks`, { method: "POST", body: data });
  }

  async deleteWebhook(siteId: string, webhookId: string): Promise<void> {
    this.assertConnected();
    await this.apiClient.request<void>(`sites/${siteId}/webhooks/${webhookId}`, { method: "DELETE" });
  }

  // ─── E-commerce ───────────────────────────────────────────────────

  async listProducts(
    siteId: string,
    params?: { limit?: number; offset?: number; archived?: boolean; localeId?: string },
  ): Promise<WebflowProduct[]> {
    this.assertConnected();
    const query = new URLSearchParams();
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.offset) query.set("offset", String(params.offset));
    if (params?.archived !== undefined) query.set("archived", String(params.archived));
    if (params?.localeId) query.set("cmsLocaleId", params.localeId);

    const response = await this.apiClient.request<{ products: WebflowProduct[] }>(
      `sites/${siteId}/products?${query.toString()}`,
      { method: "GET" },
    );
    return response.products;
  }

  async listOrders(
    siteId: string,
    params?: { limit?: number; offset?: number; status?: string },
  ): Promise<WebflowOrder[]> {
    this.assertConnected();
    const query = new URLSearchParams();
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.offset) query.set("offset", String(params.offset));
    if (params?.status) query.set("status", params.status);

    const response = await this.apiClient.request<{ orders: WebflowOrder[] }>(
      `sites/${siteId}/orders?${query.toString()}`,
      { method: "GET" },
    );
    return response.orders;
  }

  // ─── Custom Code ──────────────────────────────────────────────────

  async getSiteCustomCode(siteId: string): Promise<{ head?: string; body?: string }> {
    this.assertConnected();
    return await this.apiClient.request<{ head?: string; body?: string }>(`sites/${siteId}/custom-code`, {
      method: "GET",
    });
  }

  async updateSiteCustomCode(
    siteId: string,
    data: { head?: string; body?: string },
  ): Promise<{ head?: string; body?: string }> {
    this.assertConnected();
    return await this.apiClient.request<{ head?: string; body?: string }>(`sites/${siteId}/custom-code`, {
      method: "PATCH",
      body: data,
    });
  }

  // ─── Branches ─────────────────────────────────────────────────────

  async listBranches(siteId: string): Promise<WebflowBranch[]> {
    this.assertConnected();
    const response = await this.apiClient.request<{ branches: WebflowBranch[] }>(`sites/${siteId}/branches`, {
      method: "GET",
    });
    return response.branches;
  }

  async getBranch(siteId: string, branchId: string): Promise<WebflowBranch> {
    this.assertConnected();
    return await this.apiClient.request<WebflowBranch>(`sites/${siteId}/branches/${branchId}`, { method: "GET" });
  }

  async createBranch(siteId: string, data: { name: string; sourceBranchId?: string }): Promise<WebflowBranch> {
    this.assertConnected();
    return await this.apiClient.request<WebflowBranch>(`sites/${siteId}/branches`, { method: "POST", body: data });
  }

  async publishBranch(
    siteId: string,
    branchId: string,
    data?: { domains?: string[] },
  ): Promise<{ deployment: { id: string } }> {
    this.assertConnected();
    return await this.apiClient.request<{ deployment: { id: string } }>(
      `sites/${siteId}/branches/${branchId}/publish`,
      { method: "POST", body: data },
    );
  }

  async deployBranch(siteId: string, branchId: string, deploymentId: string): Promise<void> {
    this.assertConnected();
    await this.apiClient.request<void>(`sites/${siteId}/branches/${branchId}/deployments/${deploymentId}/deploy`, {
      method: "POST",
    });
  }
}

export interface WebflowBranch {
  id: string;
  name: string;
  isMain: boolean;
  isActive: boolean;
  createdOn: string;
  lastUpdated: string;
  lastPublished?: string;
}
