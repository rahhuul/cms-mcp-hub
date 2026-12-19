import { describe, it, expect } from "vitest";
import {
  ListProductsSchema,
  GetProductSchema,
  CreateProductSchema,
  UpdateProductSchema,
  DeleteProductSchema,
  ListVariantsSchema,
  CreateVariantSchema,
  ListImagesSchema,
  ListCollectionsSchema,
  CreateCollectionSchema,
  ListSmartCollectionsSchema,
  ListCustomersSchema,
  CreateCustomerSchema,
  ListOrdersSchema,
  ListInventoryLevelsSchema,
  ListLocationsSchema,
  ListWebhooksSchema,
  CreateWebhookSchema,
  GetShopSchema,
  GenericRequestSchema,
} from "../schemas/index.js";

describe("Product schemas", () => {
  it("ListProductsSchema applies defaults", () => {
    const result = ListProductsSchema.parse({});
    expect(result.limit).toBe(50);
    expect(result.status).toBeUndefined();
  });

  it("GetProductSchema requires product_id", () => {
    const result = GetProductSchema.parse({ product_id: 123 });
    expect(result.product_id).toBe(123);
  });

  it("CreateProductSchema validates required fields", () => {
    const result = CreateProductSchema.parse({
      title: "Test Product",
      body_html: "<p>Description</p>",
      vendor: "Test Vendor",
      product_type: "Test Type",
    });
    expect(result.title).toBe("Test Product");
    expect(result.vendor).toBe("Test Vendor");
  });

  it("UpdateProductSchema requires product_id", () => {
    const result = UpdateProductSchema.parse({ product_id: 123 });
    expect(result.product_id).toBe(123);
  });

  it("DeleteProductSchema requires product_id", () => {
    const result = DeleteProductSchema.parse({ product_id: 123 });
    expect(result.product_id).toBe(123);
  });
});

describe("Variant schemas", () => {
  it("ListVariantsSchema requires product_id", () => {
    const result = ListVariantsSchema.parse({ product_id: 123 });
    expect(result.product_id).toBe(123);
  });

  it("CreateVariantSchema validates product_id", () => {
    const result = CreateVariantSchema.parse({
      product_id: 123,
      price: "29.99",
      sku: "TEST-001",
    });
    expect(result.product_id).toBe(123);
  });
});

describe("Image schemas", () => {
  it("ListImagesSchema requires product_id", () => {
    const result = ListImagesSchema.parse({ product_id: 123 });
    expect(result.product_id).toBe(123);
  });
});

describe("Collection schemas", () => {
  it("ListCollectionsSchema applies defaults", () => {
    const result = ListCollectionsSchema.parse({});
    expect(result.limit).toBe(50);
  });

  it("CreateCollectionSchema validates required fields", () => {
    const result = CreateCollectionSchema.parse({
      title: "Test Collection",
      body_html: "<p>Description</p>",
    });
    expect(result.title).toBe("Test Collection");
  });
});

describe("Smart Collection schemas", () => {
  it("ListSmartCollectionsSchema applies defaults", () => {
    const result = ListSmartCollectionsSchema.parse({});
    expect(result.limit).toBe(50);
  });
});

describe("Customer schemas", () => {
  it("ListCustomersSchema applies defaults", () => {
    const result = ListCustomersSchema.parse({});
    expect(result.limit).toBe(50);
  });

  it("CreateCustomerSchema validates email", () => {
    const result = CreateCustomerSchema.parse({
      email: "test@example.com",
      first_name: "John",
      last_name: "Doe",
    });
    expect(result.email).toBe("test@example.com");
  });
});

describe("Order schemas", () => {
  it("ListOrdersSchema applies defaults", () => {
    const result = ListOrdersSchema.parse({});
    expect(result.limit).toBe(50);
  });
});

describe("Inventory schemas", () => {
  it("ListInventoryLevelsSchema accepts optional params", () => {
    const result = ListInventoryLevelsSchema.parse({
      location_id: 1,
      inventory_item_ids: "123,456",
    });
    expect(result.location_id).toBe(1);
  });
});

describe("Location schemas", () => {
  it("ListLocationsSchema accepts empty object", () => {
    const result = ListLocationsSchema.parse({});
    expect(result).toEqual({});
  });
});

describe("Webhook schemas", () => {
  it("ListWebhooksSchema accepts empty object", () => {
    const result = ListWebhooksSchema.parse({});
    expect(result).toEqual({});
  });

  it("CreateWebhookSchema validates required fields", () => {
    const result = CreateWebhookSchema.parse({
      address: "https://example.com/webhook",
      topic: "orders/create",
    });
    expect(result.address).toBe("https://example.com/webhook");
    expect(result.topic).toBe("orders/create");
    expect(result.format).toBe("json");
  });
});

describe("Shop schemas", () => {
  it("GetShopSchema accepts empty object", () => {
    const result = GetShopSchema.parse({});
    expect(result).toEqual({});
  });
});

describe("Generic request schema", () => {
  it("GenericRequestSchema requires path", () => {
    const result = GenericRequestSchema.parse({ path: "products.json" });
    expect(result.path).toBe("products.json");
    expect(result.method).toBe("GET");
  });

  it("GenericRequestSchema accepts all methods", () => {
    const result = GenericRequestSchema.parse({
      path: "products.json",
      method: "POST",
      data: { product: { title: "Test" } },
    });
    expect(result.method).toBe("POST");
  });
});
