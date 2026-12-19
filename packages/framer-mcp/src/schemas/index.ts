/**
 * Zod schemas for all Framer MCP tool inputs.
 */

import { z } from "zod";

const PaginationMixin = {
  limit: z.number().min(1).max(100).default(25).describe("Items per page (max 100)"),
  offset: z.number().min(0).default(0).describe("Pagination offset"),
};

// ─── Project ──────────────────────────────────────────────────────

export const GetProjectInfoSchema = z.object({});

export const GetPublishInfoSchema = z.object({});

// ─── Collections ──────────────────────────────────────────────────

export const ListCollectionsSchema = z.object({
  ...PaginationMixin,
});

export const GetCollectionSchema = z.object({
  collection_id: z.string().describe("Collection ID"),
});

export const CreateCollectionSchema = z.object({
  name: z.string().min(1).describe("Collection name"),
  slug: z.string().min(1).describe("Collection slug (URL-friendly)"),
});

export const CreateManagedCollectionSchema = z.object({
  name: z.string().min(1).describe("Managed collection name"),
  slug: z.string().min(1).describe("Managed collection slug (URL-friendly)"),
});

export const GetManagedCollectionsSchema = z.object({
  ...PaginationMixin,
});

export const GetCollectionFieldsSchema = z.object({
  collection_id: z.string().describe("Collection ID"),
});

export const AddCollectionFieldSchema = z
  .object({
    collection_id: z.string().describe("Collection ID"),
    name: z.string().min(1).describe("Field name"),
    type: z
      .enum([
        "boolean",
        "number",
        "string",
        "formattedText",
        "date",
        "enum",
        "array",
        "image",
        "file",
        "reference",
        "multiReference",
      ])
      .describe("Field type"),
    required: z.boolean().default(false).describe("Whether field is required"),
    options: z
      .array(
        z.object({
          id: z.string(),
          name: z.string(),
          color: z.string().optional(),
        }),
      )
      .optional()
      .describe("Options for enum type"),
  })
  .describe("Add a field to a collection");

// ─── Items ────────────────────────────────────────────────────────

export const ListItemsSchema = z.object({
  collection_id: z.string().describe("Collection ID"),
  ...PaginationMixin,
});

export const GetItemSchema = z.object({
  collection_id: z.string().describe("Collection ID"),
  item_id: z.string().describe("Item ID"),
});

export const CreateItemSchema = z.object({
  collection_id: z.string().describe("Collection ID"),
  slug: z.string().min(1).describe("Item slug (URL-friendly, unique within collection)"),
  field_data: z
    .record(
      z.string(),
      z.object({
        type: z.enum([
          "string",
          "number",
          "boolean",
          "date",
          "enum",
          "array",
          "formattedText",
          "image",
          "file",
          "reference",
          "multiReference",
        ]),
        value: z.unknown(),
      }),
    )
    .optional()
    .describe("Field data keyed by field ID"),
});

export const UpdateItemSchema = z.object({
  collection_id: z.string().describe("Collection ID"),
  item_id: z.string().describe("Item ID"),
  slug: z.string().optional().describe("New slug"),
  field_data: z
    .record(
      z.string(),
      z.object({
        type: z.enum([
          "string",
          "number",
          "boolean",
          "date",
          "enum",
          "array",
          "formattedText",
          "image",
          "file",
          "reference",
          "multiReference",
        ]),
        value: z.unknown(),
      }),
    )
    .optional()
    .describe("Field data to update"),
  draft: z.boolean().optional().describe("Draft status"),
});

export const DeleteItemsSchema = z.object({
  collection_id: z.string().describe("Collection ID"),
  item_ids: z.array(z.string()).min(1).describe("Item IDs to delete"),
});

export const UpsertItemsSchema = z.object({
  collection_id: z.string().describe("Collection ID"),
  items: z
    .array(
      z.object({
        id: z.string().optional().describe("Existing item ID to update (omit for new)"),
        slug: z.string().min(1).describe("Item slug"),
        field_data: z
          .record(
            z.string(),
            z.object({
              type: z.enum([
                "string",
                "number",
                "boolean",
                "date",
                "enum",
                "array",
                "formattedText",
                "image",
                "file",
                "reference",
                "multiReference",
              ]),
              value: z.unknown(),
            }),
          )
          .optional()
          .describe("Field data"),
      }),
    )
    .min(1)
    .describe("Items to create or update"),
});

// ─── Publishing ───────────────────────────────────────────────────

export const GetChangedPathsSchema = z.object({});

export const GetChangeContributorsSchema = z.object({
  from_version: z.number().optional().describe("Starting version number"),
  to_version: z.number().optional().describe("Ending version number"),
});

export const PublishSchema = z.object({});

export const DeploySchema = z.object({
  deployment_id: z.string().describe("Deployment ID from publish"),
});

export const GetDeploymentSchema = z.object({
  deployment_id: z.string().describe("Deployment ID"),
});

export const ListDeploymentsSchema = z.object({
  ...PaginationMixin,
});

// ─── Redirects ────────────────────────────────────────────────────

export const ListRedirectsSchema = z.object({
  ...PaginationMixin,
});

export const CreateRedirectSchema = z.object({
  from: z.string().min(1).describe("Source path (e.g., /old-page)"),
  to: z.string().min(1).describe("Destination URL (e.g., /new-page or https://example.com)"),
  status_code: z
    .union([z.literal(301), z.literal(302), z.literal(307), z.literal(308)])
    .default(301)
    .describe("HTTP redirect status code"),
});

export const AddRedirectsSchema = z.object({
  redirects: z
    .array(
      z.object({
        from: z.string().min(1).describe("Source path"),
        to: z.string().min(1).describe("Destination URL"),
        status_code: z
          .union([z.literal(301), z.literal(302), z.literal(307), z.literal(308)])
          .default(301)
          .describe("HTTP redirect status code"),
      }),
    )
    .min(1)
    .describe("Redirects to add"),
});

export const RemoveRedirectsSchema = z.object({
  redirect_ids: z.array(z.string()).min(1).describe("Redirect IDs to remove"),
});

export const SetRedirectOrderSchema = z.object({
  redirect_ids: z.array(z.string()).min(1).describe("Ordered redirect IDs"),
});

// ─── Localization ─────────────────────────────────────────────────

export const ListLocalesSchema = z.object({});

export const GetDefaultLocaleSchema = z.object({});

export const GetActiveLocaleSchema = z.object({});

export const ListLocalizationGroupsSchema = z.object({
  ...PaginationMixin,
});

export const SetLocalizationDataSchema = z.object({
  group_id: z.string().describe("Localization group ID"),
  data: z.record(z.string(), z.string()).describe("Localized strings keyed by locale ID"),
});

// ─── Branching ────────────────────────────────────────────────────

export const ListBranchesSchema = z.object({});

export const GetBranchSchema = z.object({
  branch_id: z.string().describe("Branch ID"),
});

export const GetActiveBranchSchema = z.object({});

export const CreateBranchSchema = z.object({
  name: z.string().min(1).describe("Branch name"),
});

// ─── User ─────────────────────────────────────────────────────────

export const GetCurrentUserSchema = z.object({});
