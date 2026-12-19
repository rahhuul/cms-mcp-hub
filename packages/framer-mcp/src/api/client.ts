/**
 * Framer API Client using framer-api package
 * Wraps the Framer Server API for MCP server usage
 */

import { connect } from "framer-api";
import { createLogger, type Logger } from "@cmsmcp/shared";
import type {
  FramerConfig,
  FramerCollection,
  FramerCollectionItem,
  FramerCollectionItemInput,
  FramerField,
  FramerDeployment,
  FramerRedirect,
  FramerLocale,
  FramerLocalizationGroup,
  FramerBranch,
  FramerUser,
  FramerProjectInfo,
  FramerPublishInfo,
  FramerChangedPaths,
} from "../types/index.js";

export class FramerClient {
  private readonly config: FramerConfig;
  private readonly logger: Logger;
  private sdkClient: FramerSDKClient | null = null;
  private connected = false;

  constructor(config: FramerConfig) {
    this.config = config;
    this.logger = createLogger("framer");
  }

  /** Connect to Framer Server API */
  async connect(): Promise<void> {
    if (this.connected && this.sdkClient) {
      return;
    }

    this.sdkClient = await connect(this.config.projectUrl, this.config.apiKey);
    this.connected = true;
    this.logger.info("Framer client connected", { projectUrl: this.config.projectUrl });
  }

  /** Disconnect from Framer Server API */
  async disconnect(): Promise<void> {
    if (this.sdkClient) {
      await this.sdkClient.disconnect();
      this.sdkClient = null;
      this.connected = false;
      this.logger.info("Framer client disconnected");
    }
  }

  /** Ensure connected before operations */
  private assertConnected(): FramerSDKClient {
    if (!this.sdkClient || !this.connected) {
      throw new Error("Framer client not connected. Call connect() first.");
    }
    return this.sdkClient;
  }

  // ─── Project Info ────────────────────────────────────────────────

  async getProjectInfo(): Promise<FramerProjectInfo> {
    const client = this.assertConnected();
    const info = await client.getProjectInfo();
    return {
      id: info.id,
      name: info.name,
      url: info.url,
    };
  }

  async getPublishInfo(): Promise<FramerPublishInfo> {
    const client = this.assertConnected();
    const info = await client.getPublishInfo();
    return {
      deployedAt: info.deployedAt,
      deploymentId: info.deploymentId,
      hostnames: info.hostnames,
    };
  }

  // ─── Collections ────────────────────────────────────────────────

  async getCollections(): Promise<FramerCollection[]> {
    const client = this.assertConnected();
    const collections = await client.getCollections();
    return collections.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      managed: c.managed,
      fields:
        c.fields?.map((f) => ({
          id: f.id,
          name: f.name,
          type: f.type,
          required: f.required,
          options: f.options,
          slugFieldBasedOn: f.slugFieldBasedOn,
          displayTime: f.displayTime,
          referencedCollectionId: f.referencedCollectionId,
        })) ?? [],
      itemCount: c.items?.length ?? 0,
    }));
  }

  async getCollection(collectionId: string): Promise<FramerCollection> {
    const client = this.assertConnected();
    const collection = await client.getCollection(collectionId);
    return {
      id: collection.id,
      name: collection.name,
      slug: collection.slug,
      managed: collection.managed,
      fields:
        collection.fields?.map((f) => ({
          id: f.id,
          name: f.name,
          type: f.type,
          required: f.required,
          options: f.options,
          slugFieldBasedOn: f.slugFieldBasedOn,
          displayTime: f.displayTime,
          referencedCollectionId: f.referencedCollectionId,
        })) ?? [],
      itemCount: collection.items?.length ?? 0,
    };
  }

  async getManagedCollections(): Promise<FramerCollection[]> {
    const client = this.assertConnected();
    const collections = await client.getManagedCollections();
    return collections.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      managed: true,
      fields:
        c.fields?.map((f) => ({
          id: f.id,
          name: f.name,
          type: f.type,
          required: f.required,
          options: f.options,
          slugFieldBasedOn: f.slugFieldBasedOn,
          displayTime: f.displayTime,
          referencedCollectionId: f.referencedCollectionId,
        })) ?? [],
      itemCount: c.items?.length ?? 0,
    }));
  }

  async createCollection(name: string, slug: string): Promise<FramerCollection> {
    const client = this.assertConnected();
    const collection = await client.createCollection({ name, slug });
    return {
      id: collection.id,
      name: collection.name,
      slug: collection.slug,
      managed: false,
      fields: [],
      itemCount: 0,
    };
  }

  async createManagedCollection(name: string, slug: string): Promise<FramerCollection> {
    const client = this.assertConnected();
    const collection = await client.createManagedCollection({ name, slug });
    return {
      id: collection.id,
      name: collection.name,
      slug: collection.slug,
      managed: true,
      fields: [],
      itemCount: 0,
    };
  }

  // ─── Fields ──────────────────────────────────────────────────────

  async getFields(collectionId: string): Promise<FramerField[]> {
    const client = this.assertConnected();
    const collection = await client.getCollection(collectionId);
    return (collection.fields ?? []).map((f) => ({
      id: f.id,
      name: f.name,
      type: f.type,
      required: f.required,
      options: f.options,
      slugFieldBasedOn: f.slugFieldBasedOn,
      displayTime: f.displayTime,
      referencedCollectionId: f.referencedCollectionId,
    }));
  }

  async addField(
    collectionId: string,
    field: { name: string; type: string; required?: boolean; options?: FramerFieldOption[] },
  ): Promise<FramerField> {
    const client = this.assertConnected();
    const collection = await client.getCollection(collectionId);
    const newField = await collection.addField(field);
    return {
      id: newField.id,
      name: newField.name,
      type: newField.type,
      required: newField.required,
      options: newField.options,
      slugFieldBasedOn: newField.slugFieldBasedOn,
      displayTime: newField.displayTime,
      referencedCollectionId: newField.referencedCollectionId,
    };
  }

  // ─── Items ───────────────────────────────────────────────────────

  async getItems(collectionId: string): Promise<FramerCollectionItem[]> {
    const client = this.assertConnected();
    const collection = await client.getCollection(collectionId);
    const items = await collection.getItems();
    return items.map((item) => ({
      id: item.id,
      nodeId: item.nodeId,
      slug: item.slug,
      draft: item.draft,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      fieldData: this.convertFieldData(item.fieldData),
    }));
  }

  async addItems(collectionId: string, items: FramerCollectionItemInput[]): Promise<void> {
    const client = this.assertConnected();
    const collection = await client.getCollection(collectionId);
    await collection.addItems(items as unknown as Parameters<typeof collection.addItems>[0]);
  }

  async removeItems(collectionId: string, itemIds: string[]): Promise<void> {
    const client = this.assertConnected();
    const collection = await client.getCollection(collectionId);
    await collection.removeItems(itemIds);
  }

  async updateItem(
    collectionId: string,
    itemId: string,
    data: { slug?: string; fieldData?: Record<string, FramerFieldValue>; draft?: boolean },
  ): Promise<FramerCollectionItem> {
    const client = this.assertConnected();
    const collection = await client.getCollection(collectionId);
    const items = await collection.getItems();
    const item = items.find((i) => i.id === itemId);
    if (!item) {
      throw new Error(`Item ${itemId} not found in collection ${collectionId}`);
    }
    await item.setAttributes(data as unknown as Parameters<typeof item.setAttributes>[0]);
    return {
      id: item.id,
      nodeId: item.nodeId,
      slug: item.slug,
      draft: item.draft,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      fieldData: this.convertFieldData(item.fieldData),
    };
  }

  // ─── Publishing ──────────────────────────────────────────────────

  async getChangedPaths(): Promise<FramerChangedPaths> {
    const client = this.assertConnected();
    return await client.getChangedPaths();
  }

  async getChangeContributors(fromVersion?: number, toVersion?: number): Promise<string[]> {
    const client = this.assertConnected();
    return await client.getChangeContributors(fromVersion, toVersion);
  }

  async publish(): Promise<FramerDeployResult> {
    const client = this.assertConnected();
    const result = await client.publish();
    return {
      deployment: {
        id: result.deployment.id,
        status: "ready",
        url: result.deployment.url,
        createdAt: new Date().toISOString(),
      },
      hostnames: result.hostnames,
    };
  }

  async deploy(deploymentId: string): Promise<FramerDeployment> {
    const client = this.assertConnected();
    await client.deploy(deploymentId);
    return {
      id: deploymentId,
      status: "ready",
      createdAt: new Date().toISOString(),
    };
  }

  async getDeployment(deploymentId: string): Promise<FramerDeployment> {
    const client = this.assertConnected();
    const deployment = await client.getDeployment(deploymentId);
    return {
      id: deployment.id,
      status: deployment.status,
      url: deployment.url,
      createdAt: deployment.createdAt,
      completedAt: deployment.completedAt,
    };
  }

  async listDeployments(): Promise<FramerDeployment[]> {
    const client = this.assertConnected();
    const deployments = await client.listDeployments();
    return deployments.map((d) => ({
      id: d.id,
      status: d.status,
      url: d.url,
      createdAt: d.createdAt,
      completedAt: d.completedAt,
    }));
  }

  // ─── Redirects ───────────────────────────────────────────────────

  async getRedirects(): Promise<FramerRedirect[]> {
    const client = this.assertConnected();
    const redirects = await client.getRedirects();
    return redirects.map((r) => ({
      id: r.id,
      from: r.from,
      to: r.to,
      statusCode: r.statusCode,
    }));
  }

  async addRedirects(redirects: Omit<FramerRedirect, "id">[]): Promise<FramerRedirect[]> {
    const client = this.assertConnected();
    const result = await client.addRedirects(redirects as unknown as Parameters<typeof client.addRedirects>[0]);
    return result.map((r) => ({
      id: r.id,
      from: r.from,
      to: r.to,
      statusCode: r.statusCode,
    }));
  }

  async removeRedirects(redirectIds: string[]): Promise<void> {
    const client = this.assertConnected();
    await client.removeRedirects(redirectIds);
  }

  async setRedirectOrder(redirectIds: string[]): Promise<void> {
    const client = this.assertConnected();
    await client.setRedirectOrder(redirectIds);
  }

  // ─── Localization ────────────────────────────────────────────────

  async getLocales(): Promise<FramerLocale[]> {
    const client = this.assertConnected();
    const locales = await client.getLocales();
    return locales.map((l) => ({
      id: l.id,
      language: l.language,
      region: l.region,
      name: l.name,
    }));
  }

  async getDefaultLocale(): Promise<FramerLocale> {
    const client = this.assertConnected();
    const locale = await client.getDefaultLocale();
    return {
      id: locale.id,
      language: locale.language,
      region: locale.region,
      name: locale.name,
    };
  }

  async getActiveLocale(): Promise<FramerLocale> {
    const client = this.assertConnected();
    const locale = await client.getActiveLocale();
    return {
      id: locale.id,
      language: locale.language,
      region: locale.region,
      name: locale.name,
    };
  }

  async getLocalizationGroups(): Promise<FramerLocalizationGroup[]> {
    const client = this.assertConnected();
    const groups = await client.getLocalizationGroups();
    return groups.map((g) => ({
      id: g.id,
      type: g.type,
      sourceId: g.sourceId,
      localizedValues: g.localizedValues,
    }));
  }

  async setLocalizationData(groupId: string, data: Record<string, string>): Promise<void> {
    const client = this.assertConnected();
    await client.setLocalizationData(groupId, data);
  }

  // ─── Branching ───────────────────────────────────────────────────

  async getBranches(): Promise<FramerBranch[]> {
    const client = this.assertConnected();
    const branches = await client.getBranches();
    return branches.map((b) => ({
      id: b.id,
      name: b.name,
      isMain: b.isMain,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
    }));
  }

  async getBranch(branchId: string): Promise<FramerBranch> {
    const client = this.assertConnected();
    const branch = await client.getBranch(branchId);
    return {
      id: branch.id,
      name: branch.name,
      isMain: branch.isMain,
      createdAt: branch.createdAt,
      updatedAt: branch.updatedAt,
    };
  }

  async getActiveBranch(): Promise<FramerBranch> {
    const client = this.assertConnected();
    const branch = await client.getActiveBranch();
    return {
      id: branch.id,
      name: branch.name,
      isMain: branch.isMain,
      createdAt: branch.createdAt,
      updatedAt: branch.updatedAt,
    };
  }

  async createBranch(name: string): Promise<FramerBranch> {
    const client = this.assertConnected();
    const branch = await client.createBranch(name);
    return {
      id: branch.id,
      name: branch.name,
      isMain: branch.isMain,
      createdAt: branch.createdAt,
      updatedAt: branch.updatedAt,
    };
  }

  // ─── User ────────────────────────────────────────────────────────

  async getCurrentUser(): Promise<FramerUser> {
    const client = this.assertConnected();
    const user = await client.getCurrentUser();
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
    };
  }

  // ─── Helper: Convert field data ──────────────────────────────────

  private convertFieldData(fieldData: Record<string, unknown>): Record<string, FramerFieldValue> {
    const result: Record<string, FramerFieldValue> = {};
    for (const [key, value] of Object.entries(fieldData)) {
      if (value && typeof value === "object" && "type" in value) {
        result[key] = value as FramerFieldValue;
      } else if (typeof value === "string") {
        result[key] = { type: "string", value };
      } else if (typeof value === "number") {
        result[key] = { type: "number", value };
      } else if (typeof value === "boolean") {
        result[key] = { type: "boolean", value };
      } else {
        result[key] = { type: "unsupported", value };
      }
    }
    return result;
  }
}
