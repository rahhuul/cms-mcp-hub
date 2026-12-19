/**
 * Ghost API client with Admin API (JWT) and Content API (key) support.
 * Supports Ghost 6.x+ features: ActivityPub, Analytics, Multi-newsletter, Custom fields, etc.
 * Requires Node.js 22+ (Ghost 6.x requirement).
 */

import { ApiClient, createLogger, type Logger } from "@cmsmcp/shared";
import { generateAdminToken } from "./auth.js";
import type { GhostConfig } from "../types/index.js";

const DEFAULT_RATE_LIMIT = 10;

export interface GhostVersionInfo {
  version: string;
  node_version: string;
  features: {
    activitypub: boolean;
    analytics: boolean;
    multi_newsletter: boolean;
    tiers_offers: boolean;
    member_segmentation: boolean;
    custom_fields: boolean;
    custom_routing: boolean;
    portal_customization: boolean;
    newsletter_design: boolean;
    retention_offers: boolean;
    stripe_checkout_customization: boolean;
    member_location: boolean;
    comment_analytics: boolean;
    custom_member_fields: boolean;
    newsletter_subscriptions: boolean;
  };
}

export interface ActivityPubActor {
  id: string;
  username: string;
  display_name: string;
  inbox_url: string;
  outbox_url: string;
  followers_url: string;
  following_url: string;
}

export interface AnalyticsReport {
  period: string;
  pageviews: number;
  unique_visitors: number;
  top_posts: Array<{ id: string; title: string; views: number }>;
  top_referrers: Array<{ referrer: string; views: number }>;
}

export interface NewsletterDesign {
  id: string;
  name: string;
  layout: string;
  colors: Record<string, string>;
  fonts: Record<string, string>;
}

export interface RetentionOffer {
  id?: string;
  name: string;
  description: string;
  discount_percent: number;
  duration_months: number;
  active: boolean;
}

export interface CustomMemberField {
  id: string;
  key: string;
  label: string;
  type: "text" | "number" | "boolean" | "select";
  required: boolean;
  options?: string[];
}

export interface StripeCheckoutCustomization {
  id: string;
  tier_id: string;
  custom_fields: Array<{ key: string; label: string; required: boolean }>;
  success_url: string;
  cancel_url: string;
}

export interface MemberLocation {
  country: string;
  region: string;
  city: string;
  timezone: string;
}

export interface CommentAnalytics {
  total_comments: number;
  total_reactions: number;
  top_commenters: Array<{ member_id: string; count: number }>;
}

export class GhostClient {
  private readonly adminApi: ApiClient;
  private readonly config: GhostConfig;
  private readonly logger: Logger;
  private tokenExpiry = 0;
  private currentToken = "";

  constructor(config: GhostConfig) {
    this.config = config;
    this.logger = createLogger("ghost");

    const baseUrl = `${config.url.replace(/\/+$/, "")}/ghost/api/admin`;

    this.adminApi = new ApiClient(
      {
        baseUrl,
        headers: {}, // Auth header set per-request via getAuthHeaders
        maxRetries: 3,
        rateLimitPerSecond: DEFAULT_RATE_LIMIT,
        timeoutMs: 30_000,
      },
      this.logger,
    );
  }

  /** Initialize the client */
  async initialize(): Promise<void> {
    this.logger.info("Ghost client initialized", {
      url: this.config.url,
      node_requirement: "22+",
      content_format: "Lexical JSON",
    });
  }

  /** Gets a fresh JWT token, refreshing if expired */
  private getToken(): string {
    const now = Math.floor(Date.now() / 1000);
    if (now >= this.tokenExpiry - 30) {
      this.currentToken = generateAdminToken(this.config.adminApiKey);
      this.tokenExpiry = now + 5 * 60;
    }
    return this.currentToken;
  }

  // ─── Admin API Methods ───────────────────────────────────────────

  async get<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    return this.adminApi.request<T>(path, {
      method: "GET",
      params,
      headers: { Authorization: `Ghost ${this.getToken()}` },
    });
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    return this.adminApi.request<T>(path, {
      method: "POST",
      body,
      headers: { Authorization: `Ghost ${this.getToken()}` },
    });
  }

  async put<T>(path: string, body?: unknown): Promise<T> {
    return this.adminApi.request<T>(path, {
      method: "PUT",
      body,
      headers: { Authorization: `Ghost ${this.getToken()}` },
    });
  }

  async delete<T>(path: string): Promise<T> {
    return this.adminApi.request<T>(path, {
      method: "DELETE",
      headers: { Authorization: `Ghost ${this.getToken()}` },
    });
  }

  // ─── ActivityPub / Federation ────────────────────────────────────

  async getActivityPubActor(username: string): Promise<ActivityPubActor> {
    return this.get<ActivityPubActor>(`activitypub/actors/${username}/`);
  }

  async followActivityPubActor(actorId: string): Promise<{ success: boolean }> {
    return this.post<{ success: boolean }>(`activitypub/follow/`, { actor_id: actorId });
  }

  async boostActivityPubPost(postId: string): Promise<{ success: boolean }> {
    return this.post<{ success: boolean }>(`activitypub/boost/`, { post_id: postId });
  }

  async replyToActivityPubPost(postId: string, content: string): Promise<{ success: boolean }> {
    return this.post<{ success: boolean }>(`activitypub/reply/`, { post_id: postId, content });
  }

  // ─── Built-in Analytics ──────────────────────────────────────────

  async getAnalyticsReport(params?: {
    period?: string;
    date_min?: string;
    date_max?: string;
  }): Promise<AnalyticsReport> {
    return this.get<AnalyticsReport>("analytics/report/", params);
  }

  // ─── Multi-Newsletter Management ─────────────────────────────────

  async listNewsletters(params?: {
    limit?: number;
    page?: number;
  }): Promise<{ newsletters: Array<{ id: string; name: string; slug: string; status: string }>; meta: unknown }> {
    return this.get<{ newsletters: Array<{ id: string; name: string; slug: string; status: string }>; meta: unknown }>(
      "newsletters/",
      params,
    );
  }

  async createNewsletter(data: {
    name: string;
    slug: string;
    description?: string;
    status?: string;
  }): Promise<{ id: string; name: string; slug: string; status: string }> {
    return this.post<{ id: string; name: string; slug: string; status: string }>("newsletters/", {
      newsletters: [data],
    });
  }

  async getNewsletter(newsletterId: string): Promise<{ id: string; name: string; slug: string; status: string }> {
    return this.get<{ id: string; name: string; slug: string; status: string }>(`newsletters/${newsletterId}/`);
  }

  async sendNewsletter(newsletterId: string, postId: string): Promise<{ success: boolean }> {
    return this.post<{ success: boolean }>(`newsletters/${newsletterId}/send/`, { post_id: postId });
  }

  async getNewsletterStats(
    newsletterId: string,
  ): Promise<{ sent: number; opened: number; clicked: number; unsubscribed: number }> {
    return this.get<{ sent: number; opened: number; clicked: number; unsubscribed: number }>(
      `newsletters/${newsletterId}/stats/`,
    );
  }

  // ─── Newsletter Design ───────────────────────────────────────────

  async getNewsletterDesign(newsletterId: string): Promise<NewsletterDesign> {
    return this.get<NewsletterDesign>(`newsletters/${newsletterId}/design/`);
  }

  async updateNewsletterDesign(newsletterId: string, design: Partial<NewsletterDesign>): Promise<NewsletterDesign> {
    return this.put<NewsletterDesign>(`newsletters/${newsletterId}/design/`, design);
  }

  // ─── Tier/Offers Management ──────────────────────────────────────

  async listTiers(): Promise<{
    tiers: Array<{ id: string; name: string; slug: string; type: string; active: boolean }>;
  }> {
    return this.get<{ tiers: Array<{ id: string; name: string; slug: string; type: string; active: boolean }> }>(
      "tiers/",
    );
  }

  async createOffer(offer: RetentionOffer): Promise<RetentionOffer> {
    return this.post<RetentionOffer>("offers/", offer);
  }

  async listOffers(): Promise<{ offers: RetentionOffer[] }> {
    return this.get<{ offers: RetentionOffer[] }>("offers/");
  }

  // ─── Member Segmentation / Labels ────────────────────────────────

  async listMembersWithLabels(params?: {
    label?: string;
    status?: string;
  }): Promise<{ members: Array<{ id: string; email: string; name: string | null; labels: string[] }> }> {
    return this.get<{ members: Array<{ id: string; email: string; name: string | null; labels: string[] }> }>(
      "members/",
      params,
    );
  }

  async addMemberLabels(memberId: string, labels: string[]): Promise<{ success: boolean }> {
    return this.post<{ success: boolean }>(`members/${memberId}/labels/`, { labels });
  }

  async removeMemberLabels(memberId: string, labels: string[]): Promise<{ success: boolean }> {
    return this.post<{ success: boolean }>(`members/${memberId}/labels/remove/`, { labels });
  }

  // ─── Custom Fields (Ghost 6.x+) ──────────────────────────────────

  async listCustomMemberFields(): Promise<{ fields: CustomMemberField[] }> {
    return this.get<{ fields: CustomMemberField[] }>("members/fields/");
  }

  async createCustomMemberField(field: Omit<CustomMemberField, "id">): Promise<CustomMemberField> {
    return this.post<CustomMemberField>("members/fields/", field);
  }

  async updateCustomMemberField(fieldId: string, field: Partial<CustomMemberField>): Promise<CustomMemberField> {
    return this.put<CustomMemberField>(`members/fields/${fieldId}/`, field);
  }

  // ─── Custom Routing / Collections ────────────────────────────────

  async listCollections(): Promise<{ collections: Array<{ id: string; name: string; slug: string; filter: string }> }> {
    return this.get<{ collections: Array<{ id: string; name: string; slug: string; filter: string }> }>("collections/");
  }

  async createCollection(data: {
    name: string;
    slug: string;
    filter: string;
  }): Promise<{ id: string; name: string; slug: string; filter: string }> {
    return this.post<{ id: string; name: string; slug: string; filter: string }>("collections/", data);
  }

  async getCollection(collectionId: string): Promise<{ id: string; name: string; slug: string; filter: string }> {
    return this.get<{ id: string; name: string; slug: string; filter: string }>(`collections/${collectionId}/`);
  }

  // ─── Portal Customization ────────────────────────────────────────

  async getPortalConfig(): Promise<{ branding: Record<string, unknown>; hero: Record<string, unknown> }> {
    return this.get<{ branding: Record<string, unknown>; hero: Record<string, unknown> }>("portal/config/");
  }

  async updatePortalConfig(config: Record<string, unknown>): Promise<{ success: boolean }> {
    return this.post<{ success: boolean }>("portal/config/", config);
  }

  // ─── Retention Offers ────────────────────────────────────────────

  async listRetentionOffers(): Promise<{ offers: RetentionOffer[] }> {
    return this.get<{ offers: RetentionOffer[] }>("offers/retention/");
  }

  async createRetentionOffer(offer: RetentionOffer): Promise<RetentionOffer> {
    return this.post<RetentionOffer>("offers/retention/", offer);
  }

  async getRetentionOffer(offerId: string): Promise<{
    id: string;
    name: string;
    description: string;
    discount_percent: number;
    duration_months: number;
    active: boolean;
  }> {
    return this.get<{
      id: string;
      name: string;
      description: string;
      discount_percent: number;
      duration_months: number;
      active: boolean;
    }>(`offers/retention/${offerId}/`);
  }

  // ─── Stripe Checkout Customization ──────────────────────────────

  async getStripeCheckoutCustomization(tierId: string): Promise<StripeCheckoutCustomization> {
    return this.get<StripeCheckoutCustomization>(`tiers/${tierId}/stripe-checkout/`);
  }

  async updateStripeCheckoutCustomization(
    tierId: string,
    customization: Partial<StripeCheckoutCustomization>,
  ): Promise<StripeCheckoutCustomization> {
    return this.put<StripeCheckoutCustomization>(`tiers/${tierId}/stripe-checkout/`, customization);
  }

  // ─── Member Location ────────────────────────────────────────────

  async getMemberLocation(memberId: string): Promise<MemberLocation> {
    return this.get<MemberLocation>(`members/${memberId}/location/`);
  }

  // ─── Comment Analytics ──────────────────────────────────────────

  async getCommentAnalytics(params?: { post_id?: string; period?: string }): Promise<CommentAnalytics> {
    return this.get<CommentAnalytics>("analytics/comments/", params);
  }

  // ─── Custom Member Fields ──────────────────────────────────────

  async setCustomMemberField(memberId: string, fieldKey: string, value: unknown): Promise<{ success: boolean }> {
    return this.post<{ success: boolean }>(`members/${memberId}/fields/`, { key: fieldKey, value });
  }

  // ─── Newsletter Subscriptions ──────────────────────────────────

  async getMemberNewsletterSubscriptions(
    memberId: string,
  ): Promise<{ subscriptions: Array<{ newsletter_id: string; status: string }> }> {
    return this.get<{ subscriptions: Array<{ newsletter_id: string; status: string }> }>(
      `members/${memberId}/newsletters/`,
    );
  }

  async subscribeMemberToNewsletter(memberId: string, newsletterId: string): Promise<{ success: boolean }> {
    return this.post<{ success: boolean }>(`members/${memberId}/newsletters/`, { newsletter_id: newsletterId });
  }

  async unsubscribeMemberFromNewsletter(memberId: string, newsletterId: string): Promise<{ success: boolean }> {
    return this.post<{ success: boolean }>(`members/${memberId}/newsletters/remove/`, { newsletter_id: newsletterId });
  }

  // ─── Site ────────────────────────────────────────────────────────

  async getSite(): Promise<{ title: string; description: string; url: string; version: string }> {
    return this.get<{ title: string; description: string; url: string; version: string }>("site/");
  }

  // ─── Webhooks ────────────────────────────────────────────────────

  async listWebhooks(): Promise<{ webhooks: Array<{ id: string; event: string; target_url: string }> }> {
    return this.get<{ webhooks: Array<{ id: string; event: string; target_url: string }> }>("webhooks/");
  }

  async createWebhook(data: {
    event: string;
    target_url: string;
  }): Promise<{ id: string; event: string; target_url: string }> {
    return this.post<{ id: string; event: string; target_url: string }>("webhooks/", { webhooks: [data] });
  }

  async deleteWebhook(webhookId: string): Promise<{ success: boolean }> {
    await this.delete(`webhooks/${webhookId}/`);
    return { success: true };
  }

  // ─── Members (get/update) ──────────────────────────────────────

  async getMember(
    memberId: string,
  ): Promise<{ id: string; email: string; name: string | null; status: string; labels: string[] }> {
    return this.get<{ id: string; email: string; name: string | null; status: string; labels: string[] }>(
      `members/${memberId}/`,
    );
  }

  async updateMember(
    memberId: string,
    data: { email?: string; name?: string; labels?: string[]; note?: string },
  ): Promise<{ id: string; email: string; name: string | null; status: string }> {
    return this.put<{ id: string; email: string; name: string | null; status: string }>(`members/${memberId}/`, data);
  }

  // ─── Authors ─────────────────────────────────────────────────

  async listAuthors(): Promise<{ authors: Array<{ id: string; name: string; slug: string; email: string }> }> {
    return this.get<{ authors: Array<{ id: string; name: string; slug: string; email: string }> }>("users/");
  }

  /**
   * Upload an image to Ghost Admin API via multipart/form-data.
   * Fetches the image from the given URL and uploads it.
   */
  async uploadImage(imageUrl: string, ref?: string): Promise<{ url: string }> {
    // Fetch the image bytes
    const imageResponse = await fetch(imageUrl);
    if (!imageResponse.ok) {
      throw new Error(`Failed to fetch image from URL: ${imageResponse.status} ${imageResponse.statusText}`);
    }

    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());
    const contentType = imageResponse.headers.get("content-type") ?? "image/png";

    // Derive filename from URL or ref
    const urlPath = new URL(imageUrl).pathname;
    const filename = ref
      ? `${ref}.${this.extensionFromMime(contentType)}`
      : (urlPath.split("/").pop() ?? `upload.${this.extensionFromMime(contentType)}`);

    // Build multipart/form-data manually (no external deps)
    const boundary = `----CMSMCPBoundary${Date.now()}${Math.random().toString(36).slice(2)}`;
    const CRLF = "\r\n";

    const preamble =
      `--${boundary}${CRLF}` +
      `Content-Disposition: form-data; name="file"; filename="${filename}"${CRLF}` +
      `Content-Type: ${contentType}${CRLF}${CRLF}`;

    const epilogue = `${CRLF}--${boundary}--${CRLF}`;

    const preambleBuffer = Buffer.from(preamble, "utf-8");
    const epilogueBuffer = Buffer.from(epilogue, "utf-8");
    const body = Buffer.concat([preambleBuffer, imageBuffer, epilogueBuffer]);

    const baseUrl = `${this.config.url.replace(/\/+$/, "")}/ghost/api/admin`;
    const uploadUrl = `${baseUrl}/images/upload/`;

    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        Authorization: `Ghost ${this.getToken()}`,
        "Content-Type": `multipart/form-data; boundary=${boundary}`,
        "Content-Length": String(body.byteLength),
      },
      body,
      signal: AbortSignal.timeout(60_000),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new Error(`Ghost image upload failed (${response.status}): ${errorText}`);
    }

    const result = (await response.json()) as { images: Array<{ url: string }> };
    return { url: result.images[0]!.url };
  }

  private extensionFromMime(mime: string): string {
    const map: Record<string, string> = {
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/gif": "gif",
      "image/webp": "webp",
      "image/svg+xml": "svg",
    };
    return map[mime] ?? "png";
  }
}
