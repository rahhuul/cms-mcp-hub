/**
 * Zod schemas for all Yoast SEO MCP tool inputs.
 */

import { z } from "zod";

const PaginationMixin = {
  page: z.number().min(1).default(1).describe("Page number"),
  per_page: z.number().min(1).max(100).default(10).describe("Items per page (max 100)"),
};

const OrderMixin = {
  orderby: z
    .enum(["date", "modified", "title", "id", "slug", "include", "comment_count"])
    .optional()
    .describe("Sort by field"),
  order: z.enum(["asc", "desc"]).default("desc").describe("Sort order"),
};

const StatusMixin = {
  status: z.enum(["publish", "draft", "pending", "private", "any"]).optional().describe("Post status"),
};

const FieldsMixin = {
  _fields: z.string().optional().describe("Comma-separated list of fields to return"),
};

// ─── SEO Head (URL-based) ────────────────────────────────────────

export const GetSeoHeadSchema = z.object({
  url: z.string().url().describe("URL to fetch SEO metadata for (e.g., https://example.com/page/)"),
});

export const GetSeoHeadByUrlSchema = z.object({
  url: z.string().url().describe("Full URL to fetch SEO metadata for"),
});

// ─── Posts ────────────────────────────────────────────────────────

export const ListPostsSchema = z.object({
  ...PaginationMixin,
  ...OrderMixin,
  ...StatusMixin,
  search: z.string().optional().describe("Search term"),
  categories: z.string().optional().describe("Comma-separated category IDs"),
  categories_exclude: z.string().optional().describe("Comma-separated category IDs to exclude"),
  tags: z.string().optional().describe("Comma-separated tag IDs"),
  tags_exclude: z.string().optional().describe("Comma-separated tag IDs to exclude"),
  author: z.string().optional().describe("Author ID"),
  author_exclude: z.string().optional().describe("Comma-separated author IDs to exclude"),
  before: z.string().optional().describe("Published before date (ISO 8601)"),
  after: z.string().optional().describe("Published after date (ISO 8601)"),
  slug: z.string().optional().describe("Post slug"),
  ...FieldsMixin,
});

export const GetPostSchema = z.object({
  post_id: z.number().describe("Post ID"),
  ...FieldsMixin,
});

export const CreatePostSchema = z.object({
  title: z.string().min(1).describe("Post title"),
  content: z.string().describe("Post content (HTML)"),
  status: z.enum(["publish", "draft", "pending", "private"]).default("draft").describe("Post status"),
  excerpt: z.string().optional().describe("Post excerpt"),
  categories: z.array(z.number()).optional().describe("Category IDs"),
  tags: z.array(z.number()).optional().describe("Tag IDs"),
  author: z.number().optional().describe("Author ID"),
  featured_media: z.number().optional().describe("Featured media ID"),
  meta: z.record(z.string()).optional().describe("Yoast SEO post meta (see YoastPostMeta for keys)"),
});

export const UpdatePostSchema = z
  .object({
    post_id: z.number().describe("Post ID"),
    title: z.string().optional(),
    content: z.string().optional(),
    status: z.enum(["publish", "draft", "pending", "private"]).optional(),
    excerpt: z.string().optional(),
    categories: z.array(z.number()).optional(),
    tags: z.array(z.number()).optional(),
    meta: z.record(z.string()).optional().describe("Yoast SEO post meta (see YoastPostMeta for keys)"),
  })
  .refine((data) => data.post_id !== undefined, { message: "post_id is required" });

export const DeletePostSchema = z
  .object({
    post_id: z.number().describe("Post ID"),
    force: z.boolean().default(true).describe("Bypass trash and force delete"),
  })
  .refine((data) => data.post_id !== undefined, { message: "post_id is required" });

export const GetPostMetaSchema = z
  .object({
    post_id: z.number().describe("Post ID"),
  })
  .refine((data) => data.post_id !== undefined, { message: "post_id is required" });

export const UpdatePostMetaSchema = z
  .object({
    post_id: z.number().describe("Post ID"),
    meta: z.record(z.string()).describe("Yoast SEO post meta keys and values (all values must be strings)"),
  })
  .refine((data) => data.post_id !== undefined, { message: "post_id is required" });

// ─── Categories ──────────────────────────────────────────────────

export const ListCategoriesSchema = z.object({
  ...PaginationMixin,
  ...OrderMixin,
  search: z.string().optional().describe("Search term"),
  hide_empty: z.boolean().default(false).describe("Hide empty categories"),
  parent: z.number().optional().describe("Parent category ID"),
  _fields: z.string().optional().describe("Comma-separated fields to return"),
});

export const GetCategorySchema = z.object({
  category_id: z.number().describe("Category ID"),
  _fields: z.string().optional().describe("Comma-separated fields to return"),
});

export const CreateCategorySchema = z.object({
  name: z.string().min(1).describe("Category name"),
  slug: z.string().optional().describe("Category slug"),
  description: z.string().optional().describe("Category description"),
  parent: z.number().optional().describe("Parent category ID"),
});

export const UpdateCategorySchema = z
  .object({
    category_id: z.number().describe("Category ID"),
    name: z.string().optional(),
    slug: z.string().optional(),
    description: z.string().optional(),
    parent: z.number().optional(),
  })
  .refine((data) => data.category_id !== undefined, { message: "category_id is required" });

export const DeleteCategorySchema = z
  .object({
    category_id: z.number().describe("Category ID"),
    force: z.boolean().default(true),
  })
  .refine((data) => data.category_id !== undefined, { message: "category_id is required" });

// ─── Tags ────────────────────────────────────────────────────────

export const ListTagsSchema = z.object({
  ...PaginationMixin,
  ...OrderMixin,
  search: z.string().optional(),
  hide_empty: z.boolean().default(false),
  _fields: z.string().optional().describe("Comma-separated fields to return"),
});

export const GetTagSchema = z.object({
  tag_id: z.number().describe("Tag ID"),
  _fields: z.string().optional(),
});

export const CreateTagSchema = z.object({
  name: z.string().min(1).describe("Tag name"),
  slug: z.string().optional(),
  description: z.string().optional(),
});

export const UpdateTagSchema = z
  .object({
    tag_id: z.number().describe("Tag ID"),
    name: z.string().optional(),
    slug: z.string().optional(),
    description: z.string().optional(),
  })
  .refine((data) => data.tag_id !== undefined, { message: "tag_id is required" });

export const DeleteTagSchema = z
  .object({
    tag_id: z.number().describe("Tag ID"),
    force: z.boolean().default(true),
  })
  .refine((data) => data.tag_id !== undefined, { message: "tag_id is required" });

// ─── Users ───────────────────────────────────────────────────────

export const ListUsersSchema = z.object({
  ...PaginationMixin,
  ...OrderMixin,
  search: z.string().optional(),
  who: z.enum(["authors"]).optional(),
  _fields: z.string().optional(),
});

export const GetUserSchema = z.object({
  user_id: z.number().describe("User ID"),
  _fields: z.string().optional(),
});

// ─── Site Info ────────────────────────────────────────────────────

export const GetSiteInfoSchema = z.object({});

// ─── Generic ─────────────────────────────────────────────────────

export const GenericRequestSchema = z.object({
  method: z.enum(["GET", "POST", "PUT", "DELETE", "PATCH"]).default("GET").describe("HTTP method"),
  path: z.string().describe("API path (e.g., 'wp/v2/posts', 'yoast/v1/get_head')"),
  data: z.record(z.unknown()).optional().describe("Request body"),
  query: z.record(z.string()).optional().describe("Query parameters"),
});
