import { describe, it, expect } from "vitest";
import {
  ListCollectionsSchema,
  GetCollectionSchema,
  CreateCollectionSchema,
  ListItemsSchema,
  CreateItemSchema,
  UpsertItemsSchema,
  PublishSchema,
  DeploySchema,
  CreateRedirectSchema,
  AddRedirectsSchema,
  ListLocalesSchema,
  SetLocalizationDataSchema,
  CreateBranchSchema,
} from "../schemas/index.js";

describe("Collection schemas", () => {
  it("ListCollectionsSchema applies defaults", () => {
    const result = ListCollectionsSchema.parse({});
    expect(result.limit).toBe(25);
    expect(result.offset).toBe(0);
  });

  it("GetCollectionSchema requires collection_id", () => {
    expect(() => GetCollectionSchema.parse({})).toThrow();
    const result = GetCollectionSchema.parse({ collection_id: "abc123" });
    expect(result.collection_id).toBe("abc123");
  });

  it("CreateCollectionSchema validates required fields", () => {
    const result = CreateCollectionSchema.parse({
      name: "Blog Posts",
      slug: "blog-posts",
    });
    expect(result.name).toBe("Blog Posts");
    expect(result.slug).toBe("blog-posts");
  });

  it("CreateCollectionSchema rejects empty name", () => {
    expect(() => CreateCollectionSchema.parse({ name: "", slug: "test" })).toThrow();
  });
});

describe("Item schemas", () => {
  it("ListItemsSchema applies defaults", () => {
    const result = ListItemsSchema.parse({ collection_id: "coll1" });
    expect(result.collection_id).toBe("coll1");
    expect(result.limit).toBe(25);
    expect(result.offset).toBe(0);
  });

  it("CreateItemSchema requires collection_id and slug", () => {
    const result = CreateItemSchema.parse({
      collection_id: "coll1",
      slug: "my-post",
    });
    expect(result.collection_id).toBe("coll1");
    expect(result.slug).toBe("my-post");
  });

  it("UpsertItemsSchema validates items array", () => {
    const result = UpsertItemsSchema.parse({
      collection_id: "coll1",
      items: [{ slug: "item1" }, { id: "existing1", slug: "item2" }],
    });
    expect(result.items).toHaveLength(2);
  });
});

describe("Publishing schemas", () => {
  it("PublishSchema accepts empty object", () => {
    const result = PublishSchema.parse({});
    expect(result).toEqual({});
  });

  it("DeploySchema requires deployment_id", () => {
    const result = DeploySchema.parse({ deployment_id: "dep123" });
    expect(result.deployment_id).toBe("dep123");
  });
});

describe("Redirect schemas", () => {
  it("CreateRedirectSchema validates required fields", () => {
    const result = CreateRedirectSchema.parse({
      from: "/old-page",
      to: "/new-page",
    });
    expect(result.from).toBe("/old-page");
    expect(result.to).toBe("/new-page");
    expect(result.status_code).toBe(301);
  });

  it("AddRedirectsSchema validates array", () => {
    const result = AddRedirectsSchema.parse({
      redirects: [
        { from: "/a", to: "/b" },
        { from: "/c", to: "/d", status_code: 302 },
      ],
    });
    expect(result.redirects).toHaveLength(2);
  });
});

describe("Localization schemas", () => {
  it("ListLocalesSchema accepts empty object", () => {
    const result = ListLocalesSchema.parse({});
    expect(result).toEqual({});
  });

  it("SetLocalizationDataSchema validates required fields", () => {
    const result = SetLocalizationDataSchema.parse({
      group_id: "group1",
      data: { "en-US": "Hello", "fr-FR": "Bonjour" },
    });
    expect(result.group_id).toBe("group1");
    expect(result.data["en-US"]).toBe("Hello");
  });
});

describe("Branching schemas", () => {
  it("CreateBranchSchema requires name", () => {
    const result = CreateBranchSchema.parse({ name: "feature/new-design" });
    expect(result.name).toBe("feature/new-design");
  });

  it("CreateBranchSchema rejects empty name", () => {
    expect(() => CreateBranchSchema.parse({ name: "" })).toThrow();
  });
});
