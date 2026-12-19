import { describe, it, expect } from "vitest";
import {
  ListSitesSchema,
  GetSiteSchema,
  ListCollectionsSchema,
  GetCollectionSchema,
  CreateCollectionSchema,
  CreateFieldSchema,
  ListItemsSchema,
  GetItemSchema,
  CreateItemsSchema,
  UpdateItemsSchema,
  PublishItemsSchema,
  ListLiveItemsSchema,
  CreateLiveItemsSchema,
  ListLocalesSchema,
  ListAssetsSchema,
  ListFormsSchema,
  ListFormSubmissionsSchema,
  ListWebhooksSchema,
  CreateWebhookSchema,
  ListProductsSchema,
  ListOrdersSchema,
  GetSiteCustomCodeSchema,
  UpdateSiteCustomCodeSchema,
  ListBranchesSchema,
  CreateBranchSchema,
  PublishBranchSchema,
  DeployBranchSchema,
} from "../schemas/index.js";

describe("Site schemas", () => {
  it("ListSitesSchema accepts empty object", () => {
    const result = ListSitesSchema.parse({});
    expect(result).toEqual({});
  });

  it("GetSiteSchema requires site_id", () => {
    const result = GetSiteSchema.parse({ site_id: "site123" });
    expect(result.site_id).toBe("site123");
  });
});

describe("Collection schemas", () => {
  it("ListCollectionsSchema applies defaults", () => {
    const result = ListCollectionsSchema.parse({ site_id: "site1" });
    expect(result.site_id).toBe("site1");
    expect(result.limit).toBe(25);
    expect(result.offset).toBe(0);
  });

  it("GetCollectionSchema requires site_id and collection_id", () => {
    const result = GetCollectionSchema.parse({ site_id: "site1", collection_id: "coll1" });
    expect(result.site_id).toBe("site1");
    expect(result.collection_id).toBe("coll1");
  });

  it("CreateCollectionSchema validates required fields", () => {
    const result = CreateCollectionSchema.parse({
      site_id: "site1",
      name: "Blog Posts",
      slug: "blog-posts",
      singular_name: "Blog Post",
    });
    expect(result.name).toBe("Blog Posts");
    expect(result.slug).toBe("blog-posts");
  });

  it("CreateFieldSchema validates required fields", () => {
    const result = CreateFieldSchema.parse({
      site_id: "site1",
      collection_id: "coll1",
      name: "Title",
      slug: "title",
      type: "PlainText",
    });
    expect(result.name).toBe("Title");
  });
});

describe("Item schemas (Staged)", () => {
  it("ListItemsSchema applies defaults", () => {
    const result = ListItemsSchema.parse({ site_id: "site1", collection_id: "coll1" });
    expect(result.site_id).toBe("site1");
    expect(result.collection_id).toBe("coll1");
    expect(result.limit).toBe(25);
  });

  it("GetItemSchema requires site_id, collection_id, item_id", () => {
    const result = GetItemSchema.parse({ site_id: "site1", collection_id: "coll1", item_id: "item1" });
    expect(result.item_id).toBe("item1");
  });

  it("CreateItemsSchema validates items array", () => {
    const result = CreateItemsSchema.parse({
      site_id: "site1",
      collection_id: "coll1",
      items: [{ field_data: { name: "Test", slug: "test" } }, { field_data: { name: "Test2", slug: "test2" } }],
    });
    expect(result.items).toHaveLength(2);
  });

  it("UpdateItemsSchema validates items array", () => {
    const result = UpdateItemsSchema.parse({
      site_id: "site1",
      collection_id: "coll1",
      items: [{ id: "item1", field_data: { name: "Updated" } }],
    });
    expect(result.items).toHaveLength(1);
  });

  it("PublishItemsSchema requires item_ids array", () => {
    const result = PublishItemsSchema.parse({
      site_id: "site1",
      collection_id: "coll1",
      item_ids: ["item1", "item2"],
    });
    expect(result.item_ids).toHaveLength(2);
  });
});

describe("Item schemas (Live)", () => {
  it("ListLiveItemsSchema applies defaults", () => {
    const result = ListLiveItemsSchema.parse({ site_id: "site1", collection_id: "coll1" });
    expect(result.limit).toBe(25);
  });

  it("CreateLiveItemsSchema validates items array", () => {
    const result = CreateLiveItemsSchema.parse({
      site_id: "site1",
      collection_id: "coll1",
      items: [{ field_data: { name: "Live Item" } }],
    });
    expect(result.items).toHaveLength(1);
  });
});

describe("Locale schemas", () => {
  it("ListLocalesSchema requires site_id", () => {
    const result = ListLocalesSchema.parse({ site_id: "site1" });
    expect(result.site_id).toBe("site1");
  });
});

describe("Asset schemas", () => {
  it("ListAssetsSchema applies defaults", () => {
    const result = ListAssetsSchema.parse({ site_id: "site1" });
    expect(result.limit).toBe(25);
  });
});

describe("Form schemas", () => {
  it("ListFormsSchema requires site_id", () => {
    const result = ListFormsSchema.parse({ site_id: "site1" });
    expect(result.site_id).toBe("site1");
  });

  it("ListFormSubmissionsSchema applies defaults", () => {
    const result = ListFormSubmissionsSchema.parse({ site_id: "site1", form_id: "form1" });
    expect(result.limit).toBe(25);
  });
});

describe("Webhook schemas", () => {
  it("ListWebhooksSchema requires site_id", () => {
    const result = ListWebhooksSchema.parse({ site_id: "site1" });
    expect(result.site_id).toBe("site1");
  });

  it("CreateWebhookSchema validates required fields", () => {
    const result = CreateWebhookSchema.parse({
      site_id: "site1",
      trigger_type: "collection_item_created",
      url: "https://example.com/webhook",
    });
    expect(result.trigger_type).toBe("collection_item_created");
    expect(result.url).toBe("https://example.com/webhook");
  });
});

describe("E-commerce schemas", () => {
  it("ListProductsSchema applies defaults", () => {
    const result = ListProductsSchema.parse({ site_id: "site1" });
    expect(result.limit).toBe(25);
  });

  it("ListOrdersSchema applies defaults", () => {
    const result = ListOrdersSchema.parse({ site_id: "site1" });
    expect(result.limit).toBe(25);
  });
});

describe("Custom Code schemas", () => {
  it("GetSiteCustomCodeSchema requires site_id", () => {
    const result = GetSiteCustomCodeSchema.parse({ site_id: "site1" });
    expect(result.site_id).toBe("site1");
  });

  it("UpdateSiteCustomCodeSchema accepts head/body", () => {
    const result = UpdateSiteCustomCodeSchema.parse({
      site_id: "site1",
      head: "<script>...</script>",
      body: "<div>...</div>",
    });
    expect(result.head).toContain("<script>");
    expect(result.body).toContain("<div>");
  });
});

describe("Branch schemas", () => {
  it("ListBranchesSchema requires site_id", () => {
    const result = ListBranchesSchema.parse({ site_id: "site1" });
    expect(result.site_id).toBe("site1");
  });

  it("CreateBranchSchema requires name", () => {
    const result = CreateBranchSchema.parse({ site_id: "site1", name: "feature/new-design" });
    expect(result.name).toBe("feature/new-design");
  });

  it("PublishBranchSchema requires branch_id", () => {
    const result = PublishBranchSchema.parse({ site_id: "site1", branch_id: "branch1" });
    expect(result.branch_id).toBe("branch1");
  });

  it("DeployBranchSchema requires deployment_id", () => {
    const result = DeployBranchSchema.parse({
      site_id: "site1",
      branch_id: "branch1",
      deployment_id: "dep123",
    });
    expect(result.deployment_id).toBe("dep123");
  });
});
