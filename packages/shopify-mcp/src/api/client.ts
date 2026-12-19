/**
 * Shopify API Client using @shopify/shopify-api
 * Wraps the Shopify Admin REST API for MCP server usage
 */

import { shopifyApi, ApiVersion, RestClient } from "@shopify/shopify-api";
import { createLogger, type Logger } from "@cmsmcp/shared";
import type {
  ShopifyConfig,
  ShopifyProduct,
  ShopifyCollection,
  ShopifyCustomer,
  ShopifyOrder,
  ShopifyInventoryLevel,
  ShopifyLocation,
  ShopifyMetafield,
  ShopifyWebhook,
  ShopifyQueryParams,
} from "../types/index.js";

export class ShopifyClient {
  private readonly config: ShopifyConfig;
  private readonly logger: Logger;
  private shopify: ReturnType<typeof shopifyApi> | null = null;
  private restClient: RestClient | null = null;
  private connected = false;

  constructor(config: ShopifyConfig) {
    this.config = {
      apiVersion: "2026-10",
      ...config,
    };
    this.logger = createLogger("shopify");
  }

  /** Connect to Shopify Admin API */
  async connect(): Promise<void> {
    if (this.connected && this.restClient) {
      return;
    }

    this.shopify = shopifyApi({
      apiVersion: this.config.apiVersion as ApiVersion,
      isCustomStoreApp: false,
      hostScheme: "https",
      hostName: this.config.shopDomain,
      accessToken: this.config.accessToken,
    });

    this.restClient = new RestClient(
      this.config.shopDomain,
      this.config.accessToken,
      this.config.apiVersion as ApiVersion,
    );
    this.connected = true;
    this.logger.info("Shopify client connected", {
      shopDomain: this.config.shopDomain,
      apiVersion: this.config.apiVersion,
    });
  }

  /** Disconnect from Shopify API */
  async disconnect(): Promise<void> {
    this.restClient = null;
    this.shopify = null;
    this.connected = false;
    this.logger.info("Shopify client disconnected");
  }

  private assertConnected(): RestClient {
    if (!this.restClient || !this.connected) {
      throw new Error("Shopify client not connected. Call connect() first.");
    }
    return this.restClient;
  }

  private buildQueryString(params?: ShopifyQueryParams): string {
    if (!params) return "";
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.set(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    return queryString ? `?${queryString}` : "";
  }

  // ─── Products ────────────────────────────────────────────────────

  async listProducts(params?: ShopifyQueryParams): Promise<{ products: ShopifyProduct[] }> {
    const client = this.assertConnected();
    const queryString = this.buildQueryString(params);
    const response = await client.get({ path: `products.json${queryString}` });
    return response.body as { products: ShopifyProduct[] };
  }

  async getProduct(productId: number, fields?: string): Promise<ShopifyProduct> {
    const client = this.assertConnected();
    const queryString = fields ? `?fields=${fields}` : "";
    const response = await client.get({ path: `products/${productId}.json${queryString}` });
    return (response.body as { product: ShopifyProduct }).product;
  }

  async createProduct(product: Partial<ShopifyProduct>): Promise<ShopifyProduct> {
    const client = this.assertConnected();
    const response = await client.post({
      path: "products.json",
      data: { product },
      type: "application/json",
    });
    return (response.body as { product: ShopifyProduct }).product;
  }

  async updateProduct(productId: number, product: Partial<ShopifyProduct>): Promise<ShopifyProduct> {
    const client = this.assertConnected();
    const response = await client.put({
      path: `products/${productId}.json`,
      data: { product },
      type: "application/json",
    });
    return (response.body as { product: ShopifyProduct }).product;
  }

  async deleteProduct(productId: number): Promise<void> {
    const client = this.assertConnected();
    await client.delete({ path: `products/${productId}.json` });
  }

  // ─── Product Variants ────────────────────────────────────────────

  async listVariants(productId: number): Promise<{ variants: ShopifyProductVariant[] }> {
    const client = this.assertConnected();
    const response = await client.get({ path: `products/${productId}/variants.json` });
    return response.body as { variants: ShopifyProductVariant[] };
  }

  async getVariant(productId: number, variantId: number): Promise<ShopifyProductVariant> {
    const client = this.assertConnected();
    const response = await client.get({ path: `products/${productId}/variants/${variantId}.json` });
    return (response.body as { variant: ShopifyProductVariant }).variant;
  }

  async createVariant(productId: number, variant: Partial<ShopifyProductVariant>): Promise<ShopifyProductVariant> {
    const client = this.assertConnected();
    const response = await client.post({
      path: `products/${productId}/variants.json`,
      data: { variant },
      type: "application/json",
    });
    return (response.body as { variant: ShopifyProductVariant }).variant;
  }

  async updateVariant(
    productId: number,
    variantId: number,
    variant: Partial<ShopifyProductVariant>,
  ): Promise<ShopifyProductVariant> {
    const client = this.assertConnected();
    const response = await client.put({
      path: `products/${productId}/variants/${variantId}.json`,
      data: { variant },
      type: "application/json",
    });
    return (response.body as { variant: ShopifyProductVariant }).variant;
  }

  async deleteVariant(productId: number, variantId: number): Promise<void> {
    const client = this.assertConnected();
    await client.delete({ path: `products/${productId}/variants/${variantId}.json` });
  }

  // ─── Product Images ──────────────────────────────────────────────

  async listImages(productId: number): Promise<{ images: ShopifyProductImage[] }> {
    const client = this.assertConnected();
    const response = await client.get({ path: `products/${productId}/images.json` });
    return response.body as { images: ShopifyProductImage[] };
  }

  async createImage(productId: number, image: Partial<ShopifyProductImage>): Promise<ShopifyProductImage> {
    const client = this.assertConnected();
    const response = await client.post({
      path: `products/${productId}/images.json`,
      data: { image },
      type: "application/json",
    });
    return (response.body as { image: ShopifyProductImage }).image;
  }

  async deleteImage(productId: number, imageId: number): Promise<void> {
    const client = this.assertConnected();
    await client.delete({ path: `products/${productId}/images/${imageId}.json` });
  }

  // ─── Collections ─────────────────────────────────────────────────

  async listCollections(params?: ShopifyQueryParams): Promise<{ custom_collections: ShopifyCollection[] }> {
    const client = this.assertConnected();
    const queryString = this.buildQueryString(params);
    const response = await client.get({ path: `custom_collections.json${queryString}` });
    return response.body as { custom_collections: ShopifyCollection[] };
  }

  async getCollection(collectionId: number): Promise<ShopifyCollection> {
    const client = this.assertConnected();
    const response = await client.get({ path: `custom_collections/${collectionId}.json` });
    return (response.body as { custom_collection: ShopifyCollection }).custom_collection;
  }

  async createCollection(collection: Partial<ShopifyCustomCollection>): Promise<ShopifyCollection> {
    const client = this.assertConnected();
    const response = await client.post({
      path: "custom_collections.json",
      data: { custom_collection: collection },
      type: "application/json",
    });
    return (response.body as { custom_collection: ShopifyCollection }).custom_collection;
  }

  async updateCollection(
    collectionId: number,
    collection: Partial<ShopifyCustomCollection>,
  ): Promise<ShopifyCollection> {
    const client = this.assertConnected();
    const response = await client.put({
      path: `custom_collections/${collectionId}.json`,
      data: { custom_collection: collection },
      type: "application/json",
    });
    return (response.body as { custom_collection: ShopifyCollection }).custom_collection;
  }

  async deleteCollection(collectionId: number): Promise<void> {
    const client = this.assertConnected();
    await client.delete({ path: `custom_collections/${collectionId}.json` });
  }

  // ─── Smart Collections ──────────────────────────────────────────

  async listSmartCollections(params?: ShopifyQueryParams): Promise<{ smart_collections: ShopifySmartCollection[] }> {
    const client = this.assertConnected();
    const queryString = this.buildQueryString(params);
    const response = await client.get({ path: `smart_collections.json${queryString}` });
    return response.body as { smart_collections: ShopifySmartCollection[] };
  }

  // ─── Customers ───────────────────────────────────────────────────

  async listCustomers(params?: ShopifyQueryParams): Promise<{ customers: ShopifyCustomer[] }> {
    const client = this.assertConnected();
    const queryString = this.buildQueryString(params);
    const response = await client.get({ path: `customers.json${queryString}` });
    return response.body as { customers: ShopifyCustomer[] };
  }

  async getCustomer(customerId: number): Promise<ShopifyCustomer> {
    const client = this.assertConnected();
    const response = await client.get({ path: `customers/${customerId}.json` });
    return (response.body as { customer: ShopifyCustomer }).customer;
  }

  async createCustomer(customer: Partial<ShopifyCustomer>): Promise<ShopifyCustomer> {
    const client = this.assertConnected();
    const response = await client.post({
      path: "customers.json",
      data: { customer },
      type: "application/json",
    });
    return (response.body as { customer: ShopifyCustomer }).customer;
  }

  async updateCustomer(customerId: number, customer: Partial<ShopifyCustomer>): Promise<ShopifyCustomer> {
    const client = this.assertConnected();
    const response = await client.put({
      path: `customers/${customerId}.json`,
      data: { customer },
      type: "application/json",
    });
    return (response.body as { customer: ShopifyCustomer }).customer;
  }

  async deleteCustomer(customerId: number): Promise<void> {
    const client = this.assertConnected();
    await client.delete({ path: `customers/${customerId}.json` });
  }

  // ─── Orders ──────────────────────────────────────────────────────

  async listOrders(params?: ShopifyQueryParams): Promise<{ orders: ShopifyOrder[] }> {
    const client = this.assertConnected();
    const queryString = this.buildQueryString(params);
    const response = await client.get({ path: `orders.json${queryString}` });
    return response.body as { orders: ShopifyOrder[] };
  }

  async getOrder(orderId: number): Promise<ShopifyOrder> {
    const client = this.assertConnected();
    const response = await client.get({ path: `orders/${orderId}.json` });
    return (response.body as { order: ShopifyOrder }).order;
  }

  async updateOrder(orderId: number, order: Partial<ShopifyOrder>): Promise<ShopifyOrder> {
    const client = this.assertConnected();
    const response = await client.put({
      path: `orders/${orderId}.json`,
      data: { order },
      type: "application/json",
    });
    return (response.body as { order: ShopifyOrder }).order;
  }

  async cancelOrder(
    orderId: number,
    params?: { reason?: string; email?: boolean; refund?: boolean },
  ): Promise<ShopifyOrder> {
    const client = this.assertConnected();
    const response = await client.post({
      path: `orders/${orderId}/cancel.json`,
      data: params || {},
      type: "application/json",
    });
    return (response.body as { order: ShopifyOrder }).order;
  }

  async closeOrder(orderId: number): Promise<ShopifyOrder> {
    const client = this.assertConnected();
    const response = await client.post({
      path: `orders/${orderId}/close.json`,
      type: "application/json",
    });
    return (response.body as { order: ShopifyOrder }).order;
  }

  async openOrder(orderId: number): Promise<ShopifyOrder> {
    const client = this.assertConnected();
    const response = await client.post({
      path: `orders/${orderId}/open.json`,
      type: "application/json",
    });
    return (response.body as { order: ShopifyOrder }).order;
  }

  // ─── Order Fulfillments ──────────────────────────────────────────

  async listFulfillments(orderId: number): Promise<{ fulfillments: ShopifyFulfillment[] }> {
    const client = this.assertConnected();
    const response = await client.get({ path: `orders/${orderId}/fulfillments.json` });
    return response.body as { fulfillments: ShopifyFulfillment[] };
  }

  async createFulfillment(orderId: number, fulfillment: Partial<ShopifyFulfillment>): Promise<ShopifyFulfillment> {
    const client = this.assertConnected();
    const response = await client.post({
      path: `orders/${orderId}/fulfillments.json`,
      data: { fulfillment },
      type: "application/json",
    });
    return (response.body as { fulfillment: ShopifyFulfillment }).fulfillment;
  }

  // ─── Customers - Addresses ───────────────────────────────────────

  async listCustomerAddresses(customerId: number): Promise<{ addresses: ShopifyCustomerAddress[] }> {
    const client = this.assertConnected();
    const response = await client.get({ path: `customers/${customerId}/addresses.json` });
    return response.body as { addresses: ShopifyCustomerAddress[] };
  }

  // ─── Inventory ───────────────────────────────────────────────────

  async listInventoryLevels(params?: {
    location_id?: number;
    inventory_item_ids?: string;
  }): Promise<{ inventory_levels: ShopifyInventoryLevel[] }> {
    const client = this.assertConnected();
    const queryString = this.buildQueryString(params as ShopifyQueryParams);
    const response = await client.get({ path: `inventory_levels.json${queryString}` });
    return response.body as { inventory_levels: ShopifyInventoryLevel[] };
  }

  async adjustInventoryLevel(
    locationId: number,
    inventoryItemId: number,
    availableAdjustment: number,
  ): Promise<ShopifyInventoryLevel> {
    const client = this.assertConnected();
    const response = await client.post({
      path: "inventory_levels/adjust.json",
      data: { location_id: locationId, inventory_item_id: inventoryItemId, available_adjustment: availableAdjustment },
      type: "application/json",
    });
    return (response.body as { inventory_level: ShopifyInventoryLevel }).inventory_level;
  }

  async setInventoryLevel(
    locationId: number,
    inventoryItemId: number,
    available: number,
  ): Promise<ShopifyInventoryLevel> {
    const client = this.assertConnected();
    const response = await client.post({
      path: "inventory_levels/set.json",
      data: { location_id: locationId, inventory_item_id: inventoryItemId, available },
      type: "application/json",
    });
    return (response.body as { inventory_level: ShopifyInventoryLevel }).inventory_level;
  }

  // ─── Locations ───────────────────────────────────────────────────

  async listLocations(): Promise<{ locations: ShopifyLocation[] }> {
    const client = this.assertConnected();
    const response = await client.get({ path: "locations.json" });
    return response.body as { locations: ShopifyLocation[] };
  }

  // ─── Metafields ──────────────────────────────────────────────────

  async listMetafields(params?: {
    metafield?: { namespace: string; key: string };
  }): Promise<{ metafields: ShopifyMetafield[] }> {
    const client = this.assertConnected();
    const queryString = this.buildQueryString(params as ShopifyQueryParams);
    const response = await client.get({ path: `metafields.json${queryString}` });
    return response.body as { metafields: ShopifyMetafield[] };
  }

  // ─── Webhooks ────────────────────────────────────────────────────

  async listWebhooks(): Promise<{ webhooks: ShopifyWebhook[] }> {
    const client = this.assertConnected();
    const response = await client.get({ path: "webhooks.json" });
    return response.body as { webhooks: ShopifyWebhook[] };
  }

  async createWebhook(webhook: Partial<ShopifyWebhook>): Promise<ShopifyWebhook> {
    const client = this.assertConnected();
    const response = await client.post({
      path: "webhooks.json",
      data: { webhook },
      type: "application/json",
    });
    return (response.body as { webhook: ShopifyWebhook }).webhook;
  }

  async deleteWebhook(webhookId: number): Promise<void> {
    const client = this.assertConnected();
    await client.delete({ path: `webhooks/${webhookId}.json` });
  }

  // ─── Shop ────────────────────────────────────────────────────────

  async getShop(): Promise<{ shop: Record<string, unknown> }> {
    const client = this.assertConnected();
    const response = await client.get({ path: "shop.json" });
    return response.body as { shop: Record<string, unknown> };
  }

  // ─── Generic Request ─────────────────────────────────────────────

  async request<T = unknown>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    path: string,
    data?: unknown,
    params?: ShopifyQueryParams,
  ): Promise<T> {
    const client = this.assertConnected();
    const fullPath = `${path}${this.buildQueryString(params)}`;

    let response;
    switch (method) {
      case "GET":
        response = await client.get({ path: fullPath });
        break;
      case "POST":
        response = await client.post({ path: fullPath, data, type: "application/json" });
        break;
      case "PUT":
        response = await client.put({ path: fullPath, data, type: "application/json" });
        break;
      case "DELETE":
        response = await client.delete({ path: fullPath });
        break;
      default:
        throw new Error(`Unsupported method: ${method}`);
    }
    return response.body as T;
  }
}
