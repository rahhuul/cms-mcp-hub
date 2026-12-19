/**
 * Zod schemas for all Contentful MCP tool inputs.
 */

import { z } from "zod";

const PaginationMixin = {
  limit: z.number().min(1).max(1000).default(100).describe("Items per page (max 1000)"),
  skip: z.number().min(0).default(0).describe("Number of items to skip"),
};

const LocaleMixin = {
  locale: z.string().optional().describe("Locale code (e.g., 'en-US', 'de-DE')"),
};

// ─── Spaces ────────────────────────────────────────────────────────

export const GetSpaceInfoSchema = z.object({});

export const ListSpacesSchema = z.object({
  ...PaginationMixin,
});

// ─── Environments ──────────────────────────────────────────────────

export const ListEnvironmentsSchema = z.object({});

export const GetEnvironmentSchema = z.object({
  environment_id: z.string().describe("Environment ID"),
});

export const CreateEnvironmentSchema = z.object({
  environment_id: z.string().min(1).max(40).describe("Environment ID (max 40 chars)"),
  name: z.string().min(1).describe("Environment name"),
});

export const DeleteEnvironmentSchema = z.object({
  environment_id: z.string().describe("Environment ID"),
});

// ─── Content Types ─────────────────────────────────────────────────

export const ListContentTypesSchema = z.object({
  ...PaginationMixin,
  ...LocaleMixin,
  "sys.id[in]": z.string().optional().describe("Comma-separated content type IDs"),
  "sys.id[nin]": z.string().optional().describe("Comma-separated content type IDs to exclude"),
});

export const GetContentTypeSchema = z.object({
  content_type_id: z.string().describe("Content Type ID"),
});

export const CreateContentTypeSchema = z
  .object({
    content_type_id: z
      .string()
      .min(1)
      .max(64)
      .describe("Content Type ID (max 64 chars, alphanumeric, dots, hyphens, underscores)"),
    name: z.string().min(1).describe("Content Type name"),
    description: z.string().optional().describe("Content Type description"),
    displayField: z.string().optional().describe("Field ID to use as display field"),
    fields: z
      .array(
        z.object({
          id: z.string().min(1).describe("Field ID"),
          name: z.string().min(1).describe("Field name"),
          type: z
            .string()
            .min(1)
            .describe("Field type (Symbol, Text, Integer, Number, Date, Boolean, Array, Object, Link, RichText)"),
          localized: z.boolean().default(false).describe("Whether field is localized"),
          required: z.boolean().default(false).describe("Whether field is required"),
          disabled: z.boolean().default(false).describe("Whether field is disabled"),
          omitted: z.boolean().default(false).describe("Whether field is omitted from CDA/CPA"),
          validations: z
            .array(
              z.object({
                linkContentType: z.array(z.string()).optional(),
                in: z.array(z.unknown()).optional(),
                linkMimetypeGroup: z.array(z.string()).optional(),
                size: z.object({ min: z.number().optional(), max: z.number().optional() }).optional(),
                range: z.object({ min: z.number().optional(), max: z.number().optional() }).optional(),
                regexp: z.object({ pattern: z.string(), flags: z.string().optional() }).optional(),
                prohibitRegexp: z.object({ pattern: z.string(), flags: z.string().optional() }).optional(),
                unique: z.boolean().optional(),
                dateRange: z.object({ min: z.string().optional(), max: z.string().optional() }).optional(),
                assetImageDimensions: z
                  .object({
                    width: z.object({ min: z.number().optional(), max: z.number().optional() }).optional(),
                    height: z.object({ min: z.number().optional(), max: z.number().optional() }).optional(),
                  })
                  .optional(),
                assetFileSize: z.object({ min: z.number().optional(), max: z.number().optional() }).optional(),
                enabledNodeTypes: z.array(z.string()).optional(),
                enabledMarks: z.array(z.string()).optional(),
              }),
            )
            .optional(),
          defaultValue: z.record(z.unknown()).optional(),
          items: z.object({ type: z.string(), validations: z.array(z.unknown()).optional() }).optional(),
          linkType: z.enum(["Entry", "Asset"]).optional(),
        }),
      )
      .optional()
      .describe("Content Type fields"),
  })
  .refine((data) => data.content_type_id.match(/^[a-zA-Z0-9-_.]{1,64}$/), {
    message: "content_type_id must match /^[a-zA-Z0-9-_.]{1,64}$/",
    path: ["content_type_id"],
  });

export const UpdateContentTypeSchema = z
  .object({
    content_type_id: z.string().describe("Content Type ID"),
    name: z.string().optional(),
    description: z.string().optional(),
    displayField: z.string().optional(),
    fields: z
      .array(
        z.object({
          id: z.string().optional(),
          newId: z.string().optional(),
          name: z.string().optional(),
          type: z.string().optional(),
          localized: z.boolean().optional(),
          required: z.boolean().optional(),
          disabled: z.boolean().optional(),
          omitted: z.boolean().optional(),
          validations: z.array(z.unknown()).optional(),
          defaultValue: z.record(z.unknown()).optional(),
          items: z.object({ type: z.string(), validations: z.array(z.unknown()).optional() }).optional(),
          linkType: z.enum(["Entry", "Asset"]).optional(),
        }),
      )
      .optional(),
  })
  .refine((data) => data.content_type_id, { message: "content_type_id is required" });

export const DeleteContentTypeSchema = z.object({
  content_type_id: z.string().describe("Content Type ID"),
});

export const ActivateContentTypeSchema = z.object({
  content_type_id: z.string().describe("Content Type ID"),
});

export const DeactivateContentTypeSchema = z.object({
  content_type_id: z.string().describe("Content Type ID"),
});

// ─── Entries ───────────────────────────────────────────────────────

export const ListEntriesSchema = z.object({
  ...PaginationMixin,
  ...LocaleMixin,
  content_type: z.string().optional().describe("Content Type ID filter"),
  select: z.string().optional().describe("Comma-separated field paths to include"),
  include: z.number().min(0).max(10).default(1).describe("Depth of linked references to resolve"),
  order: z.string().optional().describe("Sort order (e.g., 'sys.createdAt', '-fields.title')"),
  "fields.slug[match]": z.string().optional().describe("Filter by slug prefix"),
  "fields.slug[eq]": z.string().optional().describe("Filter by exact slug"),
  "sys.id[in]": z.string().optional().describe("Comma-separated entry IDs"),
  "sys.id[nin]": z.string().optional().describe("Comma-separated entry IDs to exclude"),
  "metadata.tags.sys.id[in]": z.string().optional().describe("Comma-separated tag IDs"),
  "metadata.tags.sys.id[all]": z.string().optional().describe("Comma-separated tag IDs (all must match)"),
  "metadata.concepts.sys.id[in]": z.string().optional().describe("Comma-separated concept IDs"),
  "sys.contentType.sys.id[eq]": z.string().optional().describe("Content Type ID (alternative to content_type)"),
  "sys.contentType.sys.id[in]": z.string().optional().describe("Comma-separated Content Type IDs"),
  "sys.publishedVersion[exists]": z.boolean().optional().describe("Filter by published status"),
  "sys.updatedAt[lt]": z.string().optional().describe("Updated before date (ISO 8601)"),
  "sys.updatedAt[lte]": z.string().optional().describe("Updated before or at date"),
  "sys.updatedAt[gt]": z.string().optional().describe("Updated after date"),
  "sys.updatedAt[gte]": z.string().optional().describe("Updated after or at date"),
  "sys.publishedAt[lt]": z.string().optional().describe("Published before date"),
  "sys.publishedAt[lte]": z.string().optional().describe("Published before or at date"),
  "sys.publishedAt[gt]": z.string().optional().describe("Published after date"),
  "sys.publishedAt[gte]": z.string().optional().describe("Published after or at date"),
  "metadata.tags.sys.id[exists]": z.boolean().optional().describe("Has tags"),
  "metadata.concepts.sys.id[exists]": z.boolean().optional().describe("Has concepts"),
  cursor: z.boolean().optional().describe("Enable cursor pagination"),
  pageNext: z.string().optional().describe("Next page cursor"),
  pagePrev: z.string().optional().describe("Previous page cursor"),
});

export const GetEntrySchema = z.object({
  entry_id: z.string().describe("Entry ID"),
  ...LocaleMixin,
  include: z.number().min(0).max(10).default(1).describe("Depth of linked references to resolve"),
});

export const CreateEntrySchema = z
  .object({
    content_type_id: z.string().describe("Content Type ID"),
    fields: z.record(z.unknown()).describe("Entry fields with locale values"),
    entry_id: z.string().min(1).max(64).optional().describe("Custom Entry ID (optional)"),
  })
  .refine((data) => data.content_type_id, { message: "content_type_id is required" });

export const UpdateEntrySchema = z
  .object({
    entry_id: z.string().describe("Entry ID"),
    fields: z.record(z.unknown()).optional().describe("Entry fields to update"),
    version: z.number().optional().describe("Entry version for optimistic locking"),
  })
  .refine((data) => data.entry_id, { message: "entry_id is required" });

export const DeleteEntrySchema = z.object({
  entry_id: z.string().describe("Entry ID"),
});

export const PublishEntrySchema = z
  .object({
    entry_id: z.string().describe("Entry ID"),
    version: z.number().optional().describe("Entry version for optimistic locking"),
  })
  .refine((data) => data.entry_id, { message: "entry_id is required" });

export const UnpublishEntrySchema = z
  .object({
    entry_id: z.string().describe("Entry ID"),
  })
  .refine((data) => data.entry_id, { message: "entry_id is required" });

export const ArchiveEntrySchema = z
  .object({
    entry_id: z.string().describe("Entry ID"),
  })
  .refine((data) => data.entry_id, { message: "entry_id is required" });

export const UnarchiveEntrySchema = z
  .object({
    entry_id: z.string().describe("Entry ID"),
  })
  .refine((data) => data.entry_id, { message: "entry_id is required" });

// ─── Assets ────────────────────────────────────────────────────────

export const ListAssetsSchema = z.object({
  ...PaginationMixin,
  ...LocaleMixin,
  order: z.string().optional().describe("Sort order (e.g., 'sys.createdAt')"),
  "sys.id[in]": z.string().optional().describe("Comma-separated asset IDs"),
});

export const GetAssetSchema = z.object({
  asset_id: z.string().describe("Asset ID"),
});

export const CreateAssetSchema = z
  .object({
    asset_id: z.string().min(1).max(64).describe("Asset ID"),
    title: z.record(z.string()).describe("Asset title per locale"),
    file: z
      .object({
        fileName: z.string().describe("File name"),
        contentType: z.string().describe("MIME type"),
        upload: z.string().describe("Upload URL or base64 data"),
      })
      .optional()
      .describe("File to upload (for new assets)"),
  })
  .refine((data) => data.asset_id, { message: "asset_id is required" });

export const UpdateAssetSchema = z
  .object({
    asset_id: z.string().describe("Asset ID"),
    title: z.record(z.string()).optional(),
    description: z.record(z.string()).optional(),
    file: z
      .object({
        fileName: z.string().optional(),
        contentType: z.string().optional(),
        upload: z.string().optional(),
      })
      .optional(),
  })
  .refine((data) => data.asset_id, { message: "asset_id is required" });

export const DeleteAssetSchema = z.object({
  asset_id: z.string().describe("Asset ID"),
});

export const ProcessAssetSchema = z
  .object({
    asset_id: z.string().describe("Asset ID"),
    locale: z.string().optional().describe("Locale to process for (default: en-US)"),
  })
  .refine((data) => data.asset_id, { message: "asset_id is required" });

export const PublishAssetSchema = z
  .object({
    asset_id: z.string().describe("Asset ID"),
  })
  .refine((data) => data.asset_id, { message: "asset_id is required" });

export const UnpublishAssetSchema = z
  .object({
    asset_id: z.string().describe("Asset ID"),
  })
  .refine((data) => data.asset_id, { message: "asset_id is required" });

export const ArchiveAssetSchema = z
  .object({
    asset_id: z.string().describe("Asset ID"),
  })
  .refine((data) => data.asset_id, { message: "asset_id is required" });

export const UnarchiveAssetSchema = z
  .object({
    asset_id: z.string().describe("Asset ID"),
  })
  .refine((data) => data.asset_id, { message: "asset_id is required" });

// ─── Webhooks ──────────────────────────────────────────────────────

export const ListWebhooksSchema = z.object({});

export const GetWebhookSchema = z.object({
  webhook_id: z.string().describe("Webhook ID"),
});

export const CreateWebhookSchema = z
  .object({
    name: z.string().min(1).describe("Webhook name"),
    url: z.string().url().describe("Webhook URL"),
    topics: z.array(z.string()).min(1).describe("Webhook topics (e.g., 'Entry.publish', 'Asset.create')"),
    filters: z.array(z.record(z.unknown())).optional().describe("Webhook filters"),
    transformation: z
      .object({
        headers: z.record(z.string()).optional(),
        body: z.string().optional(),
      })
      .optional()
      .describe("Payload transformation"),
    headers: z.record(z.string()).optional().describe("Custom headers"),
    httpBasicUsername: z.string().optional(),
    httpBasicPassword: z.string().optional(),
  })
  .refine((data) => data.name, { message: "name is required" });

export const UpdateWebhookSchema = z
  .object({
    webhook_id: z.string().describe("Webhook ID"),
    name: z.string().optional(),
    url: z.string().url().optional(),
    topics: z.array(z.string()).optional(),
    filters: z.array(z.record(z.unknown())).optional(),
    transformation: z
      .object({
        headers: z.record(z.string()).optional(),
        body: z.string().optional(),
      })
      .optional(),
    headers: z.record(z.string()).optional(),
    httpBasicUsername: z.string().optional(),
    httpBasicPassword: z.string().optional(),
  })
  .refine((data) => data.webhook_id, { message: "webhook_id is required" });

export const DeleteWebhookSchema = z
  .object({
    webhook_id: z.string().describe("Webhook ID"),
  })
  .refine((data) => data.webhook_id, { message: "webhook_id is required" });

// ─── Locales ───────────────────────────────────────────────────────

export const ListLocalesSchema = z.object({});

// ─── Releases ──────────────────────────────────────────────────────

export const ListReleasesSchema = z.object({
  ...PaginationMixin,
});

export const GetReleaseSchema = z.object({
  release_id: z.string().describe("Release ID"),
});

export const CreateReleaseSchema = z
  .object({
    name: z.string().min(1).describe("Release name"),
    actions: z
      .array(
        z.object({
          entity: z.object({
            sys: z.object({
              type: z.enum(["Entry", "Asset", "ContentType"]),
              linkType: z.string(),
              id: z.string(),
            }),
          }),
          action: z.enum(["publish", "unpublish", "archive", "unarchive"]),
          plannedAt: z.string().optional().describe("ISO 8601 date for scheduled action"),
        }),
      )
      .min(1)
      .describe("Release actions"),
  })
  .refine((data) => data.name, { message: "name is required" });

export const UpdateReleaseSchema = z
  .object({
    release_id: z.string().describe("Release ID"),
    name: z.string().optional(),
    actions: z
      .array(
        z.object({
          entity: z.object({
            sys: z.object({
              type: z.enum(["Entry", "Asset", "ContentType"]),
              linkType: z.string(),
              id: z.string(),
            }),
          }),
          action: z.enum(["publish", "unpublish", "archive", "unarchive"]),
          plannedAt: z.string().optional(),
        }),
      )
      .optional(),
  })
  .refine((data) => data.release_id, { message: "release_id is required" });

export const DeleteReleaseSchema = z
  .object({
    release_id: z.string().describe("Release ID"),
  })
  .refine((data) => data.release_id, { message: "release_id is required" });

export const PublishReleaseSchema = z
  .object({
    release_id: z.string().describe("Release ID"),
  })
  .refine((data) => data.release_id, { message: "release_id is required" });

export const ValidateReleaseSchema = z
  .object({
    release_id: z.string().describe("Release ID"),
  })
  .refine((data) => data.release_id, { message: "release_id is required" });
