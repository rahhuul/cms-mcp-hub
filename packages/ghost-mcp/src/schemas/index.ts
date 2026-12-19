/**
 * Zod schemas for all Ghost MCP tool inputs.
 */

import { z } from "zod";

const PaginationMixin = {
  limit: z.number().min(1).max(100).default(15).describe("Items per page (max 100)"),
  page: z.number().min(1).default(1).describe("Page number"),
};

// ==================== Posts ====================

export const ListPostsSchema = z.object({
  ...PaginationMixin,
  filter: z.string().optional().describe("Ghost NQL filter (e.g., 'tag:news+featured:true', 'status:draft')"),
  include: z.string().optional().describe("Relations to include (e.g., 'tags,authors')"),
  fields: z.string().optional().describe("Specific fields to return (e.g., 'title,slug,published_at')"),
  order: z.string().optional().describe("Sort order (e.g., 'published_at desc')"),
});

export const GetPostSchema = z.object({
  id: z.string().optional().describe("Post ID"),
  slug: z.string().optional().describe("Post slug (alternative to ID)"),
  include: z.string().optional().describe("Relations to include (e.g., 'tags,authors')"),
  fields: z.string().optional().describe("Specific fields to return"),
});

export const CreatePostSchema = z.object({
  title: z.string().min(1).describe("Post title"),
  lexical: z.string().optional().describe("Post content in Lexical JSON format"),
  html: z.string().optional().describe("Post content as HTML (converted to Lexical internally)"),
  status: z.enum(["draft", "published", "scheduled"]).default("draft").describe("Post status"),
  slug: z.string().optional().describe("URL slug (auto-generated if omitted)"),
  featured: z.boolean().optional().describe("Feature the post"),
  tags: z
    .array(
      z.object({
        name: z.string().optional(),
        id: z.string().optional(),
        slug: z.string().optional(),
      }),
    )
    .optional()
    .describe("Tags -- new tags created automatically by name"),
  authors: z
    .array(z.object({ id: z.string() }))
    .optional()
    .describe("Author IDs"),
  published_at: z.string().optional().describe("Publish date for scheduled posts (ISO 8601)"),
  excerpt: z.string().optional().describe("Custom excerpt"),
  meta_title: z.string().optional().describe("SEO title"),
  meta_description: z.string().optional().describe("SEO description"),
});

export const UpdatePostSchema = z.object({
  id: z.string().describe("Post ID to update"),
  updated_at: z.string().describe("Current updated_at value (required for collision detection)"),
  title: z.string().optional().describe("Post title"),
  lexical: z.string().optional().describe("Post content in Lexical JSON format"),
  html: z.string().optional().describe("Post content as HTML"),
  status: z.enum(["draft", "published", "scheduled"]).optional().describe("Post status"),
  slug: z.string().optional().describe("URL slug"),
  featured: z.boolean().optional().describe("Feature the post"),
  tags: z
    .array(
      z.object({
        name: z.string().optional(),
        id: z.string().optional(),
      }),
    )
    .optional()
    .describe("Tags"),
  excerpt: z.string().optional().describe("Custom excerpt"),
  meta_title: z.string().optional().describe("SEO title"),
  meta_description: z.string().optional().describe("SEO description"),
});

export const DeletePostSchema = z.object({
  id: z.string().describe("Post ID to delete"),
});

// ==================== Pages ====================

export const ListPagesSchema = z.object({
  ...PaginationMixin,
  filter: z.string().optional().describe("Ghost NQL filter"),
  include: z.string().optional().describe("Relations to include"),
  order: z.string().optional().describe("Sort order"),
});

export const CreatePageSchema = z.object({
  title: z.string().min(1).describe("Page title"),
  lexical: z.string().optional().describe("Page content in Lexical JSON"),
  html: z.string().optional().describe("Page content as HTML"),
  status: z.enum(["draft", "published"]).default("draft").describe("Page status"),
  slug: z.string().optional().describe("URL slug"),
});

export const UpdatePageSchema = z.object({
  id: z.string().describe("Page ID to update"),
  updated_at: z.string().describe("Current updated_at value"),
  title: z.string().optional().describe("Page title"),
  lexical: z.string().optional().describe("Page content in Lexical JSON"),
  html: z.string().optional().describe("Page content as HTML"),
  status: z.enum(["draft", "published"]).optional().describe("Page status"),
  slug: z.string().optional().describe("URL slug"),
});

export const DeletePageSchema = z.object({
  id: z.string().describe("Page ID to delete"),
});

// ==================== Tags ====================

export const ListTagsSchema = z.object({
  ...PaginationMixin,
  filter: z.string().optional().describe("Ghost NQL filter"),
  include: z.string().optional().describe("Include 'count.posts' to get post counts"),
  order: z.string().optional().describe("Sort order"),
});

export const CreateTagSchema = z.object({
  name: z.string().min(1).describe("Tag name"),
  slug: z.string().optional().describe("URL slug"),
  description: z.string().optional().describe("Tag description"),
});

export const DeleteTagSchema = z.object({
  id: z.string().describe("Tag ID to delete"),
});

// ==================== Authors ====================

export const ListAuthorsSchema = z.object({
  ...PaginationMixin,
  include: z.string().optional().describe("Include 'count.posts' to get post counts"),
});

// ==================== Members ====================

export const ListMembersSchema = z.object({
  ...PaginationMixin,
  filter: z.string().optional().describe("Ghost NQL filter (e.g., 'status:paid')"),
  search: z.string().optional().describe("Search by name or email"),
  order: z.string().optional().describe("Sort order"),
});

export const GetMemberSchema = z.object({
  id: z.string().describe("Member ID"),
});

export const UpdateMemberSchema = z.object({
  id: z.string().describe("Member ID"),
  updated_at: z.string().describe("Current updated_at value"),
  name: z.string().optional().describe("Member name"),
  email: z.string().email().optional().describe("Member email"),
  labels: z
    .array(z.object({ name: z.string() }))
    .optional()
    .describe("Labels for segmentation"),
  note: z.string().optional().describe("Internal note"),
  newsletters: z
    .array(z.object({ id: z.string() }))
    .optional()
    .describe("Newsletter subscriptions"),
});

export const CreateMemberSchema = z.object({
  email: z.string().email().describe("Member email"),
  name: z.string().optional().describe("Member name"),
  labels: z
    .array(z.object({ name: z.string() }))
    .optional()
    .describe("Labels for segmentation"),
  note: z.string().optional().describe("Internal note"),
  newsletters: z
    .array(z.object({ id: z.string() }))
    .optional()
    .describe("Newsletter subscriptions"),
});

// ==================== Tiers & Newsletters ====================

export const ListTiersSchema = z.object({
  ...PaginationMixin,
});

export const ListNewslettersSchema = z.object({
  ...PaginationMixin,
});

export const CreateNewsletterSchema = z.object({
  name: z.string().min(1).describe("Newsletter name"),
  slug: z.string().min(1).describe("Newsletter slug"),
  description: z.string().optional().describe("Newsletter description"),
  status: z.enum(["draft", "active"]).default("draft").describe("Newsletter status"),
});

export const GetNewsletterSchema = z.object({
  newsletter_id: z.string().describe("Newsletter ID"),
});

export const SendNewsletterSchema = z.object({
  newsletter_id: z.string().describe("Newsletter ID"),
  post_id: z.string().describe("Post ID to send as newsletter"),
});

export const GetNewsletterStatsSchema = z.object({
  newsletter_id: z.string().describe("Newsletter ID"),
});

// ==================== Newsletter Design ====================

export const GetNewsletterDesignSchema = z.object({
  newsletter_id: z.string().describe("Newsletter ID"),
});

export const UpdateNewsletterDesignSchema = z.object({
  newsletter_id: z.string().describe("Newsletter ID"),
  layout: z.string().optional().describe("Layout name"),
  colors: z.record(z.string(), z.string()).optional().describe("Color scheme"),
  fonts: z.record(z.string(), z.string()).optional().describe("Font settings"),
});

// ==================== Tier/Offers Management ====================

export const CreateOfferSchema = z.object({
  name: z.string().min(1).describe("Offer name"),
  description: z.string().describe("Offer description"),
  discount_percent: z.number().min(1).max(100).describe("Discount percentage"),
  duration_months: z.number().min(1).describe("Duration in months"),
  active: z.boolean().default(true).describe("Whether offer is active"),
});

export const ListOffersSchema = z.object({
  ...PaginationMixin,
});

// ==================== Member Segmentation / Labels ====================

export const ListMembersWithLabelsSchema = z.object({
  ...PaginationMixin,
  label: z.string().optional().describe("Filter by label"),
  status: z.string().optional().describe("Filter by member status"),
});

export const AddMemberLabelsSchema = z.object({
  member_id: z.string().describe("Member ID"),
  labels: z.array(z.string()).min(1).describe("Labels to add"),
});

export const RemoveMemberLabelsSchema = z.object({
  member_id: z.string().describe("Member ID"),
  labels: z.array(z.string()).min(1).describe("Labels to remove"),
});

// ==================== Custom Fields (Ghost 6.x+) ====================

export const ListCustomMemberFieldsSchema = z.object({});

export const CreateCustomMemberFieldSchema = z.object({
  key: z.string().min(1).describe("Field key (unique identifier)"),
  label: z.string().min(1).describe("Field label"),
  type: z.enum(["text", "number", "boolean", "select"]).describe("Field type"),
  required: z.boolean().default(false).describe("Whether field is required"),
  options: z.array(z.string()).optional().describe("Options for select type"),
});

export const UpdateCustomMemberFieldSchema = z.object({
  field_id: z.string().describe("Field ID"),
  key: z.string().optional().describe("Field key"),
  label: z.string().optional().describe("Field label"),
  type: z.enum(["text", "number", "boolean", "select"]).optional().describe("Field type"),
  required: z.boolean().optional().describe("Whether field is required"),
  options: z.array(z.string()).optional().describe("Options for select type"),
});

// ==================== Custom Routing / Collections ====================

export const ListCollectionsSchema = z.object({
  ...PaginationMixin,
});

export const CreateCollectionSchema = z.object({
  name: z.string().min(1).describe("Collection name"),
  slug: z.string().min(1).describe("Collection slug"),
  filter: z.string().describe("Ghost NQL filter for this collection"),
});

export const GetCollectionSchema = z.object({
  collection_id: z.string().describe("Collection ID"),
});

// ==================== Portal Customization ====================

export const GetPortalConfigSchema = z.object({});

export const UpdatePortalConfigSchema = z.object({
  branding: z.record(z.string(), z.unknown()).optional().describe("Branding configuration"),
  hero: z.record(z.string(), z.unknown()).optional().describe("Hero section configuration"),
});

// ==================== Retention Offers ====================

export const ListRetentionOffersSchema = z.object({
  ...PaginationMixin,
});

export const CreateRetentionOfferSchema = z.object({
  name: z.string().min(1).describe("Offer name"),
  description: z.string().describe("Offer description"),
  discount_percent: z.number().min(1).max(100).describe("Discount percentage"),
  duration_months: z.number().min(1).describe("Duration in months"),
  active: z.boolean().default(true).describe("Whether offer is active"),
});

export const GetRetentionOfferSchema = z.object({
  offer_id: z.string().describe("Retention offer ID"),
});

// ==================== Stripe Checkout Customization ====================

export const GetStripeCheckoutCustomizationSchema = z.object({
  tier_id: z.string().describe("Tier ID"),
});

export const UpdateStripeCheckoutCustomizationSchema = z.object({
  tier_id: z.string().describe("Tier ID"),
  custom_fields: z
    .array(
      z.object({
        key: z.string(),
        label: z.string(),
        required: z.boolean(),
      }),
    )
    .optional(),
  success_url: z.string().url().optional(),
  cancel_url: z.string().url().optional(),
});

// ==================== Member Location ====================

export const GetMemberLocationSchema = z.object({
  member_id: z.string().describe("Member ID"),
});

// ==================== Comment Analytics ====================

export const GetCommentAnalyticsSchema = z.object({
  post_id: z.string().optional().describe("Filter by post ID"),
  period: z.enum(["day", "week", "month", "year"]).optional().describe("Period for analytics"),
});

// ==================== Custom Member Fields ====================

export const SetCustomMemberFieldSchema = z.object({
  member_id: z.string().describe("Member ID"),
  field_key: z.string().describe("Field key"),
  value: z.unknown().describe("Field value"),
});

// ==================== Newsletter Subscriptions ====================

export const GetMemberNewsletterSubscriptionsSchema = z.object({
  member_id: z.string().describe("Member ID"),
});

export const SubscribeMemberToNewsletterSchema = z.object({
  member_id: z.string().describe("Member ID"),
  newsletter_id: z.string().describe("Newsletter ID"),
});

export const UnsubscribeMemberFromNewsletterSchema = z.object({
  member_id: z.string().describe("Member ID"),
  newsletter_id: z.string().describe("Newsletter ID"),
});

// ==================== ActivityPub / Federation ====================

export const FollowActivityPubActorSchema = z.object({
  actor_id: z.string().describe("ActivityPub actor ID to follow"),
});

export const BoostActivityPubPostSchema = z.object({
  post_id: z.string().describe("Post ID to boost"),
});

export const ReplyToActivityPubPostSchema = z.object({
  post_id: z.string().describe("Post ID to reply to"),
  content: z.string().min(1).describe("Reply content"),
});

// ==================== Built-in Analytics ====================

export const GetAnalyticsReportSchema = z.object({
  period: z.enum(["day", "week", "month", "year"]).optional().describe("Report period"),
  date_min: z.string().optional().describe("Start date (YYYY-MM-DD)"),
  date_max: z.string().optional().describe("End date (YYYY-MM-DD)"),
});

// ==================== Image Upload ====================

export const UploadImageSchema = z.object({
  url: z.string().url().describe("URL of the image to upload"),
  ref: z.string().optional().describe("Reference ID for the upload"),
});

// ==================== Webhooks ====================

export const ListWebhooksSchema = z.object({
  ...PaginationMixin,
});

export const CreateWebhookSchema = z.object({
  event: z.string().describe("Event to trigger the webhook (e.g., 'post.published', 'member.added')"),
  target_url: z.string().url().describe("Target URL to receive the webhook"),
});

export const UpdateWebhookSchema = z.object({
  id: z.string().describe("Webhook ID"),
  event: z.string().optional().describe("Event to trigger the webhook"),
  target_url: z.string().url().optional().describe("Target URL to receive the webhook"),
});

export const DeleteWebhookSchema = z.object({
  id: z.string().describe("Webhook ID to delete"),
});

// ==================== Site ====================

export const GetSiteSchema = z.object({});
