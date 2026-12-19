import { describe, it, expect } from "vitest";
import {
  GetSeoHeadSchema,
  ListPostsSchema,
  GetPostSchema,
  CreatePostSchema,
  UpdatePostSchema,
  DeletePostSchema,
  GetPostMetaSchema,
  UpdatePostMetaSchema,
  ListCategoriesSchema,
  GetCategorySchema,
  CreateCategorySchema,
  ListTagsSchema,
  GetTagSchema,
  CreateTagSchema,
  ListUsersSchema,
  GetUserSchema,
  GetSiteInfoSchema,
  GenericRequestSchema,
} from "../schemas/index.js";

describe("SEO Head schemas", () => {
  it("GetSeoHeadSchema requires valid URL", () => {
    const result = GetSeoHeadSchema.parse({ url: "https://example.com/page/" });
    expect(result.url).toBe("https://example.com/page/");
  });

  it("GetSeoHeadSchema rejects invalid URL", () => {
    expect(() => GetSeoHeadSchema.parse({ url: "not-a-url" })).toThrow();
  });
});

describe("Post schemas", () => {
  it("ListPostsSchema applies defaults", () => {
    const result = ListPostsSchema.parse({});
    expect(result.page).toBe(1);
    expect(result.per_page).toBe(10);
    expect(result.order).toBe("desc");
  });

  it("GetPostSchema requires post_id", () => {
    const result = GetPostSchema.parse({ post_id: 123 });
    expect(result.post_id).toBe(123);
  });

  it("CreatePostSchema validates required fields", () => {
    const result = CreatePostSchema.parse({
      title: "Test Post",
      content: "<p>Content</p>",
      status: "draft",
    });
    expect(result.title).toBe("Test Post");
    expect(result.status).toBe("draft");
  });

  it("UpdatePostSchema requires post_id", () => {
    const result = UpdatePostSchema.parse({ post_id: 123 });
    expect(result.post_id).toBe(123);
  });

  it("DeletePostSchema requires post_id", () => {
    const result = DeletePostSchema.parse({ post_id: 123 });
    expect(result.post_id).toBe(123);
  });

  it("GetPostMetaSchema requires post_id", () => {
    const result = GetPostMetaSchema.parse({ post_id: 123 });
    expect(result.post_id).toBe(123);
  });

  it("UpdatePostMetaSchema validates required fields", () => {
    const result = UpdatePostMetaSchema.parse({
      post_id: 123,
      meta: { _yoast_wpseo_linkdex: "85" },
    });
    expect(result.post_id).toBe(123);
    expect(result.meta._yoast_wpseo_linkdex).toBe("85");
  });
});

describe("Category schemas", () => {
  it("ListCategoriesSchema applies defaults", () => {
    const result = ListCategoriesSchema.parse({});
    expect(result.page).toBe(1);
    expect(result.per_page).toBe(10);
    expect(result.hide_empty).toBe(false);
  });

  it("GetCategorySchema requires category_id", () => {
    const result = GetCategorySchema.parse({ category_id: 123 });
    expect(result.category_id).toBe(123);
  });

  it("CreateCategorySchema validates required fields", () => {
    const result = CreateCategorySchema.parse({
      name: "Test Category",
      description: "A test category",
    });
    expect(result.name).toBe("Test Category");
  });
});

describe("Tag schemas", () => {
  it("ListTagsSchema applies defaults", () => {
    const result = ListTagsSchema.parse({});
    expect(result.page).toBe(1);
    expect(result.per_page).toBe(10);
  });

  it("GetTagSchema requires tag_id", () => {
    const result = GetTagSchema.parse({ tag_id: 123 });
    expect(result.tag_id).toBe(123);
  });

  it("CreateTagSchema validates required fields", () => {
    const result = CreateTagSchema.parse({ name: "Test Tag" });
    expect(result.name).toBe("Test Tag");
  });
});

describe("User schemas", () => {
  it("ListUsersSchema applies defaults", () => {
    const result = ListUsersSchema.parse({});
    expect(result.page).toBe(1);
    expect(result.per_page).toBe(10);
  });

  it("GetUserSchema requires user_id", () => {
    const result = GetUserSchema.parse({ user_id: 123 });
    expect(result.user_id).toBe(123);
  });
});

describe("Site schemas", () => {
  it("GetSiteInfoSchema accepts empty object", () => {
    const result = GetSiteInfoSchema.parse({});
    expect(result).toEqual({});
  });
});

describe("Generic request schema", () => {
  it("GenericRequestSchema requires path", () => {
    const result = GenericRequestSchema.parse({ path: "wp/v2/posts" });
    expect(result.path).toBe("wp/v2/posts");
    expect(result.method).toBe("GET");
  });

  it("GenericRequestSchema accepts all methods", () => {
    const result = GenericRequestSchema.parse({
      path: "wp/v2/posts",
      method: "POST",
      data: { title: "Test" },
    });
    expect(result.method).toBe("POST");
    expect(result.data).toEqual({ title: "Test" });
  });
});
