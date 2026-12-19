/**
 * Wix REST API v2 client.
 * Auth via Authorization header (API key) + wix-site-id header.
 * Handles rate limiting, retries, WQL query support, and async bulk operations.
 */

import { ApiClient, createLogger, type Logger } from "@cmsmcp/shared";
import type { WixConfig } from "../types/index.js";

export interface AsyncJobStatus {
  id: string;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELED";
  progress?: number;
  result?: unknown;
  error?: string;
}

export interface BulkPatchResult {
  jobId: string;
  status: string;
}

export interface BulkRemoveResult {
  jobId: string;
  status: string;
}

export interface CartV2 {
  id: string;
  lineItems: Array<{
    catalogReference: { catalogItemId: string; options?: Record<string, unknown>; quantity: number };
    price?: { amount: string; currency: string };
  }>;
  appliedDiscounts?: Array<{ couponId: string; amount: string }>;
  shippingInfo?: { deliveryOption?: string; regionId?: string };
  buyerInfo?: { contactId?: string; email?: string };
}

export interface CheckoutV2 {
  id: string;
  cartId: string;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELED";
  paymentStatus: "NOT_PAID" | "PAID" | "PARTIALLY_REFUNDED" | "FULLY_REFUNDED";
  fulfillmentStatus: "NOT_FULFILLED" | "PARTIALLY_FULFILLED" | "FULFILLED";
  transactions?: Array<{ id: string; amount: string; currency: string; status: string }>;
}

export class WixClient {
  private readonly api: ApiClient;
  private readonly logger: Logger;

  constructor(config: WixConfig) {
    this.logger = createLogger("wix");

    this.api = new ApiClient(
      {
        baseUrl: "https://www.wixapis.com",
        headers: {
          Authorization: config.apiKey,
          "wix-site-id": config.siteId,
        },
        maxRetries: 3,
        rateLimitPerSecond: 5,
        timeoutMs: 30_000,
      },
      this.logger,
    );
  }

  async get<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    return this.api.get<T>(path, params);
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    return this.api.post<T>(path, body);
  }

  async patch<T>(path: string, body?: unknown): Promise<T> {
    return this.api.patch<T>(path, body);
  }

  async del<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    return this.api.delete<T>(path, params);
  }

  // ─── Data Items V2 Async Bulk Operations ────────────────────────────────

  /**
   * Bulk patch (update) data items matching a filter asynchronously.
   * Returns a job ID to track progress.
   */
  async asyncPatchDataItemsByFilter(
    collectionId: string,
    filter: Record<string, unknown>,
    data: Record<string, unknown>
  ): Promise<BulkPatchResult> {
    return this.api.post<BulkPatchResult>("/wix-data/v2/items/async-patch", {
      dataCollectionId: collectionId,
      filter,
      dataItem: { data },
    });
  }

  /**
   * Bulk remove data items matching a filter asynchronously.
   * Returns a job ID to track progress.
   */
  async asyncRemoveDataItemsByFilter(
    collectionId: string,
    filter: Record<string, unknown>
  ): Promise<BulkRemoveResult> {
    return this.api.post<BulkRemoveResult>("/wix-data/v2/items/async-remove", {
      dataCollectionId: collectionId,
      filter,
    });
  }

  /**
   * Get the status of an async bulk operation job.
   */
  async getAsyncJobStatus(jobId: string): Promise<AsyncJobStatus> {
    return this.api.get<AsyncJobStatus>(`/wix-data/v2/async-jobs/${jobId}`);
  }

  /**
   * Wait for an async job to complete and return the final result.
   */
  async waitForAsyncJob(jobId: string, pollIntervalMs = 2000, timeoutMs = 60000): Promise<AsyncJobStatus> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const status = await this.getAsyncJobStatus(jobId);

      if (status.status === "COMPLETED" || status.status === "FAILED" || status.status === "CANCELED") {
        return status;
      }

      await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
    }

    throw new Error(`Async job ${jobId} timed out after ${timeoutMs}ms`);
  }

  // ─── Cart V2 (Unified Cart + Checkout) ────────────────────────────────

  /**
   * Create a new Cart V2.
   */
  async createCartV2(cart?: Partial<CartV2>): Promise<CartV2> {
    return this.api.post<CartV2>("/wix-ecom/v2/carts", cart || {});
  }

  /**
   * Get a Cart V2 by ID.
   */
  async getCartV2(cartId: string): Promise<CartV2> {
    return this.api.get<CartV2>(`/wix-ecom/v2/carts/${cartId}`);
  }

  /**
   * Update a Cart V2 (add/remove line items, update quantities, apply coupons).
   */
  async updateCartV2(cartId: string, updates: Partial<CartV2>): Promise<CartV2> {
    return this.api.patch<CartV2>(`/wix-ecom/v2/carts/${cartId}`, updates);
  }

  /**
   * Add line items to a Cart V2.
   */
  async addCartV2LineItems(
    cartId: string,
    lineItems: Array<{
      catalogReference: { catalogItemId: string; options?: Record<string, unknown>; quantity: number };
    }>
  ): Promise<CartV2> {
    return this.api.post<CartV2>(`/wix-ecom/v2/carts/${cartId}/line-items`, { lineItems });
  }

  /**
   * Remove line items from a Cart V2.
   */
  async removeCartV2LineItems(cartId: string, lineItemIds: string[]): Promise<CartV2> {
    return this.api.post<CartV2>(`/wix-ecom/v2/carts/${cartId}/line-items/remove`, { lineItemIds });
  }

  /**
   * Create a Checkout V2 from a Cart V2.
   */
  async createCheckoutV2(cartId: string, checkoutData?: Partial<CheckoutV2>): Promise<CheckoutV2> {
    return this.api.post<CheckoutV2>("/wix-ecom/v2/checkouts", {
      cartId,
      ...checkoutData,
    });
  }

  /**
   * Get a Checkout V2 by ID.
   */
  async getCheckoutV2(checkoutId: string): Promise<CheckoutV2> {
    return this.api.get<CheckoutV2>(`/wix-ecom/v2/checkouts/${checkoutId}`);
  }

  /**
   * Complete a Checkout V2 (process payment).
   */
  async completeCheckoutV2(checkoutId: string, paymentData: Record<string, unknown>): Promise<CheckoutV2> {
    return this.api.post<CheckoutV2>(`/wix-ecom/v2/checkouts/${checkoutId}/complete`, paymentData);
  }

  // ─── Data Collections V2 Plugin Management ────────────────────────────

  /**
   * Add a plugin to a data collection.
   */
  async addDataCollectionPlugin(
    collectionId: string,
    pluginType: "PUBLISH" | "DRAFT_ITEMS" | "MULTILINGUAL" | "URLIZED" | "CMS" | "CATALOG"
  ): Promise<{ pluginId: string }> {
    return this.api.post<{ pluginId: string }>(`/wix-data/v2/collections/${collectionId}/plugins`, {
      pluginType,
    });
  }

  /**
   * Remove a plugin from a data collection.
   */
  async removeDataCollectionPlugin(collectionId: string, pluginId: string): Promise<void> {
    await this.api.del(`/wix-data/v2/collections/${collectionId}/plugins/${pluginId}`);
  }

  /**
   * List plugins on a data collection.
   */
  async listDataCollectionPlugins(collectionId: string): Promise<Array<{ pluginId: string; pluginType: string }>> {
    return this.api.get<Array<{ pluginId: string; pluginType: string }>>(`/wix-data/v2/collections/${collectionId}/plugins`);
  }

  // ─── Bulk Publish/Unpublish Data Items ────────────────────────────────

  /**
   * Bulk publish draft data items.
   */
  async bulkPublishDataItems(collectionId: string, itemIds: string[]): Promise<{ jobId: string }> {
    return this.api.post<{ jobId: string }>("/wix-data/v2/items/bulk-publish", {
      dataCollectionId: collectionId,
      itemIds,
    });
  }

  /**
   * Bulk unpublish (move to draft) data items.
   */
  async bulkUnpublishDataItems(collectionId: string, itemIds: string[]): Promise<{ jobId: string }> {
    return this.api.post<{ jobId: string }>("/wix-data/v2/items/bulk-unpublish", {
      dataCollectionId: collectionId,
      itemIds,
    });
  }

  /**
   * Bulk create draft copies of published items.
   */
  async bulkCreateDataItemDrafts(collectionId: string, itemIds: string[]): Promise<{ jobId: string }> {
    return this.api.post<{ jobId: string }>("/wix-data/v2/items/bulk-create-drafts", {
      dataCollectionId: collectionId,
      itemIds,
    });
  }
}