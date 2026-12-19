/**
 * Contentful API Client using contentful-management SDK
 * Wraps the Contentful Management API for MCP server usage
 */

import { createClient } from "contentful-management";
import { createLogger, type Logger } from "@cmsmcp/shared";
import type {
  ContentfulConfig,
  ContentfulEntry,
  ContentfulAsset,
  ContentfulContentType,
  ContentfulSpace,
  ContentfulEnvironment,
  ContentfulWebhook,
  ContentfulCollection,
  ContentfulQueryParams,
  ContentfulRelease,
} from "../types/index.js";

export class ContentfulClient {
  private readonly config: ContentfulConfig;
  private readonly logger: Logger;
  private cmaClient: ReturnType<typeof createClient> | null = null;
  private connected = false;

  constructor(config: ContentfulConfig) {
    this.config = config;
    this.logger = createLogger("contentful");
  }

  /** Connect to Contentful Management API */
  async connect(): Promise<void> {
    if (this.connected && this.cmaClient) {
      return;
    }

    this.cmaClient = createClient({
      accessToken: this.config.accessToken,
      host: this.config.host || "api.contentful.com",
    });

    this.connected = true;
    this.logger.info("Contentful client connected", {
      spaceId: this.config.spaceId,
      environmentId: this.config.environmentId,
    });
  }

  /** Disconnect from Contentful API */
  async disconnect(): Promise<void> {
    this.cmaClient = null;
    this.connected = false;
    this.logger.info("Contentful client disconnected");
  }

  private assertConnected(): ReturnType<typeof createClient> {
    if (!this.cmaClient || !this.connected) {
      throw new Error("Contentful client not connected. Call connect() first.");
    }
    return this.cmaClient;
  }

  private getSpace() {
    const client = this.assertConnected();
    return client.getSpace(this.config.spaceId);
  }

  private getEnvironmentFromSpace(space: Awaited<ReturnType<typeof this.getSpace>>) {
    return space.getEnvironment(this.config.environmentId);
  }

  // ─── Spaces ────────────────────────────────────────────────────────

  async getSpaceInfo(): Promise<ContentfulSpace> {
    const space = await this.getSpace();
    return space.toPlainObject() as ContentfulSpace;
  }

  async listSpaces(): Promise<ContentfulCollection<ContentfulSpace>> {
    const client = this.assertConnected();
    const spaces = await client.getSpaces();
    return { ...spaces, items: spaces.items.map((s) => s.toPlainObject() as ContentfulSpace) };
  }

  // ─── Environments ──────────────────────────────────────────────────

  async listEnvironments(): Promise<ContentfulCollection<ContentfulEnvironment>> {
    const space = await this.getSpace();
    const environments = await space.getEnvironments();
    return { ...environments, items: environments.items.map((e) => e.toPlainObject() as ContentfulEnvironment) };
  }

  async getEnvironment(envId: string): Promise<ContentfulEnvironment> {
    const space = await this.getSpace();
    const environment = await space.getEnvironment(envId);
    return environment.toPlainObject() as ContentfulEnvironment;
  }

  async createEnvironment(envId: string, name: string): Promise<ContentfulEnvironment> {
    const space = await this.getSpace();
    const environment = await space.createEnvironmentWithId(envId, { name });
    return environment.toPlainObject() as ContentfulEnvironment;
  }

  async deleteEnvironment(envId: string): Promise<void> {
    const space = await this.getSpace();
    const environment = await space.getEnvironment(envId);
    await environment.delete();
  }

  // ─── Content Types ─────────────────────────────────────────────────

  async listContentTypes(query?: ContentfulQueryParams): Promise<ContentfulCollection<ContentfulContentType>> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const contentTypes = await environment.getContentTypes(query);
    return { ...contentTypes, items: contentTypes.items.map((ct) => ct.toPlainObject() as ContentfulContentType) };
  }

  async getContentType(contentTypeId: string): Promise<ContentfulContentType> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const contentType = await environment.getContentType(contentTypeId);
    return contentType.toPlainObject() as ContentfulContentType;
  }

  async createContentType(contentTypeId: string, data: ContentTypeProps): Promise<ContentfulContentType> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const contentType = await environment.createContentTypeWithId(contentTypeId, data);
    return contentType.toPlainObject() as ContentfulContentType;
  }

  async updateContentType(
    contentTypeId: string,
    data: Partial<ContentTypeProps>,
    _version?: number,
  ): Promise<ContentfulContentType> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const contentType = await environment.getContentType(contentTypeId);
    Object.assign(contentType, data);
    const updated = await contentType.update();
    return updated.toPlainObject() as ContentfulContentType;
  }

  async deleteContentType(contentTypeId: string): Promise<void> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const contentType = await environment.getContentType(contentTypeId);
    await contentType.unpublish();
    await contentType.delete();
  }

  async activateContentType(contentTypeId: string): Promise<ContentfulContentType> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const contentType = await environment.getContentType(contentTypeId);
    const activated = await contentType.publish();
    return activated.toPlainObject() as ContentfulContentType;
  }

  async deactivateContentType(contentTypeId: string): Promise<ContentfulContentType> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const contentType = await environment.getContentType(contentTypeId);
    const deactivated = await contentType.unpublish();
    return deactivated.toPlainObject() as ContentfulContentType;
  }

  // ─── Entries ───────────────────────────────────────────────────────

  async listEntries(query?: ContentfulQueryParams): Promise<ContentfulCollection<ContentfulEntry>> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const entries = await environment.getEntries(query);
    return { ...entries, items: entries.items.map((e) => e.toPlainObject() as ContentfulEntry) };
  }

  async getEntry(entryId: string, query?: ContentfulQueryParams): Promise<ContentfulEntry> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const entry = await environment.getEntry(entryId, query);
    return entry.toPlainObject() as ContentfulEntry;
  }

  async createEntry(
    contentTypeId: string,
    fields: Record<string, unknown>,
    entryId?: string,
  ): Promise<ContentfulEntry> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const entry = entryId
      ? await environment.createEntryWithId(contentTypeId, entryId, { fields })
      : await environment.createEntry(contentTypeId, { fields });
    return entry.toPlainObject() as ContentfulEntry;
  }

  async updateEntry(entryId: string, fields: Record<string, unknown>, _version?: number): Promise<ContentfulEntry> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const entry = await environment.getEntry(entryId);
    Object.assign(entry.fields, fields);
    const updated = await entry.update();
    return updated.toPlainObject() as ContentfulEntry;
  }

  async deleteEntry(entryId: string): Promise<void> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const entry = await environment.getEntry(entryId);
    await entry.unpublish();
    await entry.delete();
  }

  async publishEntry(entryId: string, _version?: number): Promise<ContentfulEntry> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const entry = await environment.getEntry(entryId);
    const published = await entry.publish();
    return published.toPlainObject() as ContentfulEntry;
  }

  async unpublishEntry(entryId: string): Promise<ContentfulEntry> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const entry = await environment.getEntry(entryId);
    const unpublished = await entry.unpublish();
    return unpublished.toPlainObject() as ContentfulEntry;
  }

  async archiveEntry(entryId: string): Promise<ContentfulEntry> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const entry = await environment.getEntry(entryId);
    const archived = await entry.archive();
    return archived.toPlainObject() as ContentfulEntry;
  }

  async unarchiveEntry(entryId: string): Promise<ContentfulEntry> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const entry = await environment.getEntry(entryId);
    const unarchived = await entry.unarchive();
    return unarchived.toPlainObject() as ContentfulEntry;
  }

  // ─── Assets ────────────────────────────────────────────────────────

  async listAssets(query?: {
    limit?: number;
    skip?: number;
    order?: string;
    "sys.id[in]"?: string;
  }): Promise<ContentfulCollection<ContentfulAsset>> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const assets = await environment.getAssets(query);
    return { ...assets, items: assets.items.map((a) => a.toPlainObject() as ContentfulAsset) };
  }

  async getAsset(assetId: string): Promise<ContentfulAsset> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const asset = await environment.getAsset(assetId);
    return asset.toPlainObject() as ContentfulAsset;
  }

  async createAsset(
    assetId: string,
    fields: { title: Record<string, string>; file?: { fileName: string; contentType: string; upload: string } },
  ): Promise<ContentfulAsset> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const asset = await environment.createAssetWithId(assetId, fields);
    return asset.toPlainObject() as ContentfulAsset;
  }

  async updateAsset(
    assetId: string,
    fields: Partial<{
      title: Record<string, string>;
      description: Record<string, string>;
      file: { fileName: string; contentType: string; upload: string };
    }>,
  ): Promise<ContentfulAsset> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const asset = await environment.getAsset(assetId);
    Object.assign(asset.fields, fields);
    const updated = await asset.update();
    return updated.toPlainObject() as ContentfulAsset;
  }

  async deleteAsset(assetId: string): Promise<void> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const asset = await environment.getAsset(assetId);
    await asset.unpublish();
    await asset.delete();
  }

  async processAsset(assetId: string, locale?: string): Promise<ContentfulAsset> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const asset = await environment.getAsset(assetId);
    const processed = await asset.processForLocale(locale || "en-US");
    return processed.toPlainObject() as ContentfulAsset;
  }

  async publishAsset(assetId: string): Promise<ContentfulAsset> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const asset = await environment.getAsset(assetId);
    const published = await asset.publish();
    return published.toPlainObject() as ContentfulAsset;
  }

  async unpublishAsset(assetId: string): Promise<ContentfulAsset> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const asset = await environment.getAsset(assetId);
    const unpublished = await asset.unpublish();
    return unpublished.toPlainObject() as ContentfulAsset;
  }

  async archiveAsset(assetId: string): Promise<ContentfulAsset> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const asset = await environment.getAsset(assetId);
    const archived = await asset.archive();
    return archived.toPlainObject() as ContentfulAsset;
  }

  async unarchiveAsset(assetId: string): Promise<ContentfulAsset> {
    const space = await this.getSpace();
    const environment = await this.getEnvironmentFromSpace(space);
    const asset = await environment.getAsset(assetId);
    const unarchived = await asset.unarchive();
    return unarchived.toPlainObject() as ContentfulAsset;
  }

  // ─── Webhooks ──────────────────────────────────────────────────────

  async listWebhooks(): Promise<ContentfulCollection<ContentfulWebhook>> {
    const space = await this.getSpace();
    const webhooks = await space.getWebhooks();
    return { ...webhooks, items: webhooks.items.map((w) => w.toPlainObject() as ContentfulWebhook) };
  }

  async getWebhook(webhookId: string): Promise<ContentfulWebhook> {
    const space = await this.getSpace();
    const webhook = await space.getWebhook(webhookId);
    return webhook.toPlainObject() as ContentfulWebhook;
  }

  async createWebhook(data: {
    name: string;
    url: string;
    topics: string[];
    filters?: Record<string, unknown>[];
    headers?: Record<string, string>;
  }): Promise<ContentfulWebhook> {
    const space = await this.getSpace();
    const webhook = await space.createWebhook(data);
    return webhook.toPlainObject() as ContentfulWebhook;
  }

  async updateWebhook(
    webhookId: string,
    data: Partial<{ name: string; url: string; topics: string[]; filters: Record<string, unknown>[] }>,
  ): Promise<ContentfulWebhook> {
    const space = await this.getSpace();
    const webhook = await space.getWebhook(webhookId);
    Object.assign(webhook, data);
    const updated = await webhook.update();
    return updated.toPlainObject() as ContentfulWebhook;
  }

  async deleteWebhook(webhookId: string): Promise<void> {
    const space = await this.getSpace();
    const webhook = await space.getWebhook(webhookId);
    await webhook.delete();
  }

  // ─── Locales ───────────────────────────────────────────────────────

  async listLocales(): Promise<ContentfulLocale[]> {
    const space = await this.getSpace();
    const locales = await space.getLocales();
    return locales.map((l) => l.toPlainObject());
  }

  // ─── Releases ──────────────────────────────────────────────────────

  async listReleases(query?: { limit?: number; skip?: number }): Promise<ContentfulCollection<ContentfulRelease>> {
    const space = await this.getSpace();
    const releases = await space.getReleases(query);
    return { ...releases, items: releases.items.map((r) => r.toPlainObject()) };
  }

  async getRelease(releaseId: string): Promise<ContentfulRelease> {
    const space = await this.getSpace();
    const release = await space.getRelease(releaseId);
    return release.toPlainObject() as ContentfulRelease;
  }

  async createRelease(data: {
    name: string;
    actions: Array<{
      entity: { sys: { type: string; linkType: string; id: string } };
      action: "publish" | "unpublish" | "archive" | "unarchive";
      plannedAt?: string;
    }>;
  }): Promise<ContentfulRelease> {
    const space = await this.getSpace();
    const release = await space.createRelease(data);
    return release.toPlainObject() as ContentfulRelease;
  }

  async updateRelease(
    releaseId: string,
    data: Partial<{
      name: string;
      actions: Array<{
        entity: { sys: { type: string; linkType: string; id: string } };
        action: "publish" | "unpublish" | "archive" | "unarchive";
        plannedAt?: string;
      }>;
    }>,
  ): Promise<ContentfulRelease> {
    const space = await this.getSpace();
    const release = await space.getRelease(releaseId);
    Object.assign(release, data);
    const updated = await release.update();
    return updated.toPlainObject() as ContentfulRelease;
  }

  async deleteRelease(releaseId: string): Promise<void> {
    const space = await this.getSpace();
    const release = await space.getRelease(releaseId);
    await release.delete();
  }

  async publishRelease(releaseId: string): Promise<ContentfulRelease> {
    const space = await this.getSpace();
    const release = await space.getRelease(releaseId);
    const published = await release.publish();
    return published.toPlainObject() as ContentfulRelease;
  }

  async validateRelease(releaseId: string): Promise<{ valid: boolean; errors: string[] }> {
    const space = await this.getSpace();
    const release = await space.getRelease(releaseId);
    const validation = await release.validate();
    return { valid: validation.valid, errors: validation.errors };
  }

  // ─── Locales ───────────────────────────────────────────────────────

  async getLocales(): Promise<ContentfulLocale[]> {
    const space = await this.getSpace();
    const locales = await space.getLocales();
    return locales.map((l) => l.toPlainObject());
  }
}
