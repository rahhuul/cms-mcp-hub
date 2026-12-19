/**
 * Zod schemas for all Webflow MCP tool inputs.
 */

import { z } from "zod";

const PaginationMixin = {
  limit: z.number().min(1).max(100).default(25).describe("Items per page (max 100)"),
  offset: z.number().min(0).default(0).describe("Pagination offset"),
};

const LocaleMixin = {
  locale_id: z.string().optional().describe("Locale ID (e.g., 'en-US', 'fr-FR')"),
};

// ─── Sites ────────────────────────────────────────────────────────

export const ListSitesSchema = z.object({});

export const GetSiteSchema = z.object({
  site_id: z.string().describe("Site ID"),
});

// ─── Collections ──────────────────────────────────────────────────

export const ListCollectionsSchema = z.object({
  site_id: z.string().describe("Site ID"),
  ...PaginationMixin,
});

export const GetCollectionSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
});

export const CreateCollectionSchema = z.object({
  site_id: z.string().describe("Site ID"),
  name: z.string().min(1).describe("Collection name"),
  slug: z.string().min(1).describe("Collection slug (URL-friendly)"),
  singular_name: z.string().min(1).describe("Singular name for items"),
  description: z.string().optional().describe("Collection description"),
  fields: z
    .array(
      z.object({
        name: z.string(),
        slug: z.string(),
        type: z.string(),
        is_required: z.boolean().optional(),
        help_text: z.string().optional(),
        default_value: z.string().optional(),
        validation: z.record(z.unknown()).optional(),
        options: z
          .array(
            z.object({
              name: z.string(),
              slug: z.string(),
              color: z.string().optional(),
            }),
          )
          .optional(),
        reference_collection_id: z.string().optional(),
        reference_field_id: z.string().optional(),
      }),
    )
    .optional()
    .describe("Collection fields"),
});

export const DeleteCollectionSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
});

// ─── Collection Fields ────────────────────────────────────────────

export const CreateFieldSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
  name: z.string().min(1).describe("Field name"),
  slug: z.string().min(1).describe("Field slug"),
  type: z.string().describe("Field type (PlainText, RichText, Image, etc.)"),
  is_required: z.boolean().default(false).describe("Whether field is required"),
  help_text: z.string().optional().describe("Help text for editors"),
  default_value: z.string().optional().describe("Default value"),
  validation: z.record(z.unknown()).optional().describe("Validation rules"),
  options: z
    .array(
      z.object({
        name: z.string(),
        slug: z.string(),
        color: z.string().optional(),
      }),
    )
    .optional()
    .describe("Options for Option/MultiOption fields"),
  reference_collection_id: z.string().optional().describe("Reference collection ID for Reference fields"),
  reference_field_id: z.string().optional().describe("Reference field ID for Reference fields"),
});

export const UpdateFieldSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
  field_id: z.string().describe("Field ID"),
  name: z.string().optional().describe("Field name"),
  slug: z.string().optional().describe("Field slug"),
  is_required: z.boolean().optional().describe("Whether field is required"),
  help_text: z.string().optional().describe("Help text"),
  default_value: z.string().optional().describe("Default value"),
  validation: z.record(z.unknown()).optional().describe("Validation rules"),
  options: z
    .array(
      z.object({
        name: z.string(),
        slug: z.string(),
        color: z.string().optional(),
      }),
    )
    .optional()
    .describe("Options for Option/MultiOption fields"),
});

export const DeleteFieldSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
  field_id: z.string().describe("Field ID"),
});

// ─── Collection Items (Staged) ────────────────────────────────────

export const ListItemsSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
  ...PaginationMixin,
  ...LocaleMixin,
  archived: z.boolean().optional().describe("Filter by archived status"),
});

export const GetItemSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
  item_id: z.string().describe("Item ID"),
  ...LocaleMixin,
});

export const CreateItemsSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
  items: z
    .array(
      z.object({
        field_data: z.record(z.unknown()).describe("Field data keyed by field slug"),
        id: z.string().optional().describe("Existing item ID to add locale variants"),
        cms_locale_ids: z.array(z.string()).optional().describe("Locale IDs to create in"),
        all_cms_locales: z.boolean().optional().describe("Create in all site locales"),
        is_archived: z.boolean().default(false).describe("Archive the item"),
        is_draft: z.boolean().default(true).describe("Create as draft"),
      }),
    )
    .min(1)
    .max(100)
    .describe("Items to create (max 100)"),
  skip_invalid_files: z.boolean().default(true).describe("Skip invalid files"),
});

export const UpdateItemsSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
  items: z
    .array(
      z.object({
        id: z.string().describe("Item ID"),
        field_data: z.record(z.unknown()).describe("Field data to update"),
        cms_locale_ids: z.array(z.string()).optional().describe("Locale IDs to update"),
      }),
    )
    .min(1)
    .describe("Items to update"),
});

export const DeleteItemsSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
  items: z
    .array(
      z.object({
        id: z.string().describe("Item ID"),
        cms_locale_ids: z.array(z.string()).optional().describe("Locale IDs to delete"),
      }),
    )
    .min(1)
    .describe("Items to delete"),
});

export const PublishItemsSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
  item_ids: z.array(z.string()).min(1).describe("Item IDs to publish"),
  cms_locale_ids: z.array(z.string()).optional().describe("Locale IDs to publish"),
});

export const UnpublishItemsSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
  item_ids: z.array(z.string()).min(1).describe("Item IDs to unpublish"),
  cms_locale_ids: z.array(z.string()).optional().describe("Locale IDs to unpublish"),
});

// ─── Collection Items (Live) ──────────────────────────────────────

export const ListLiveItemsSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
  ...PaginationMixin,
  ...LocaleMixin,
});

export const GetLiveItemSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
  item_id: z.string().describe("Item ID"),
  ...LocaleMixin,
});

export const CreateLiveItemsSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
  items: z
    .array(
      z.object({
        field_data: z.record(z.unknown()).describe("Field data keyed by field slug"),
        cms_locale_ids: z.array(z.string()).optional().describe("Locale IDs"),
      }),
    )
    .min(1)
    .describe("Items to create"),
});

export const UpdateLiveItemsSchema = z.object({
  site_id: z.string().describe("Site ID"),
  collection_id: z.string().describe("Collection ID"),
  items: z
    .array(
      z.object({
        id: z.string().describe("Item ID"),
        field_data: z.record(z.unknown()).describe("Field data to update"),
        cms_locale_ids: z.array(z.string()).optional().describe("Locale IDs to update"),
      }),
    )
    .min(1)
    .describe("Items to update"),
});

// ─── Locales ──────────────────────────────────────────────────────

export const ListLocalesSchema = z.object({
  site_id: z.string().describe("Site ID"),
});

// ─── Assets ───────────────────────────────────────────────────────

export const ListAssetsSchema = z.object({
  site_id: z.string().describe("Site ID"),
  ...PaginationMixin,
  folder_id: z.string().optional().describe("Filter by folder ID"),
});

export const GetAssetSchema = z.object({
  site_id: z.string().describe("Site ID"),
  asset_id: z.string().describe("Asset ID"),
});

export const ListAssetFoldersSchema = z.object({
  site_id: z.string().describe("Site ID"),
});

// ─── Forms ────────────────────────────────────────────────────────

export const ListFormsSchema = z.object({
  site_id: z.string().describe("Site ID"),
});

export const ListFormSubmissionsSchema = z.object({
  site_id: z.string().describe("Site ID"),
  form_id: z.string().describe("Form ID"),
  ...PaginationMixin,
});

// ─── Webhooks ─────────────────────────────────────────────────────

export const ListWebhooksSchema = z.object({
  site_id: z.string().describe("Site ID"),
});

export const CreateWebhookSchema = z.object({
  site_id: z.string().describe("Site ID"),
  trigger_type: z.string().describe("Event trigger type (e.g., 'collection_item_created', 'collection_item_updated')"),
  url: z.string().url().describe("Webhook target URL"),
  description: z.string().optional().describe("Webhook description"),
  filter: z.record(z.unknown()).optional().describe("Event filter"),
});

export const DeleteWebhookSchema = z.object({
  site_id: z.string().describe("Site ID"),
  webhook_id: z.string().describe("Webhook ID"),
});

// ─── E-commerce ───────────────────────────────────────────────────

export const ListProductsSchema = z.object({
  site_id: z.string().describe("Site ID"),
  ...PaginationMixin,
  ...LocaleMixin,
  archived: z.boolean().optional().describe("Filter by archived status"),
});

export const ListOrdersSchema = z.object({
  site_id: z.string().describe("Site ID"),
  ...PaginationMixin,
  status: z.string().optional().describe("Filter by order status"),
});

// ─── Custom Code ──────────────────────────────────────────────────

export const GetSiteCustomCodeSchema = z.object({
  site_id: z.string().describe("Site ID"),
});

export const UpdateSiteCustomCodeSchema = z.object({
  site_id: z.string().describe("Site ID"),
  head: z.string().optional().describe("Custom code for <head>"),
  body: z.string().optional().describe("Custom code for <body>"),
});

// ─── Branches ─────────────────────────────────────────────────────

export const ListBranchesSchema = z.object({
  site_id: z.string().describe("Site ID"),
});

export const GetBranchSchema = z.object({
  site_id: z.string().describe("Site ID"),
  branch_id: z.string().describe("Branch ID"),
});

export const CreateBranchSchema = z.object({
  site_id: z.string().describe("Site ID"),
  name: z.string().min(1).describe("Branch name"),
  source_branch_id: z.string().optional().describe("Source branch ID (defaults to main)"),
});

export const PublishBranchSchema = z.object({
  site_id: z.string().describe("Site ID"),
  branch_id: z.string().describe("Branch ID"),
  domains: z.array(z.string()).optional().describe("Custom domains to deploy to"),
});

export const DeployBranchSchema = z.object({
  site_id: z.string().describe("Site ID"),
  branch_id: z.string().describe("Branch ID"),
  deployment_id: z.string().describe("Deployment ID from publish"),
});
