import { describe, it, expect, vi, beforeEach } from "vitest";
import { FramerClient } from "../api/client.js";

vi.mock("framer-api", () => ({
  connect: vi.fn(),
}));

vi.mock("@cmsmcp/shared", () => ({
  createLogger: () => ({
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
  }),
}));

const { connect } = await import("framer-api");

describe("FramerClient", () => {
  let client: FramerClient;
  let mockSdkClient: Record<string, unknown>;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new FramerClient({
      projectUrl: "https://framer.com/projects/test123",
      apiKey: "test-api-key",
    });

    mockSdkClient = {
      disconnect: vi.fn().mockResolvedValue(undefined),
      getProjectInfo: vi
        .fn()
        .mockResolvedValue({ id: "test123", name: "Test Project", url: "https://test.framer.website" }),
      getPublishInfo: vi
        .fn()
        .mockResolvedValue({ deployedAt: "2024-01-01", deploymentId: "dep1", hostnames: ["test.framer.website"] }),
      getCollections: vi.fn().mockResolvedValue([]),
      getCollection: vi.fn().mockResolvedValue({
        id: "coll1",
        name: "Collection 1",
        slug: "collection-1",
        managed: false,
        fields: [],
        items: [],
      }),
      getManagedCollections: vi.fn().mockResolvedValue([]),
      createCollection: vi.fn().mockResolvedValue({ id: "new1", name: "New", slug: "new", managed: false }),
      createManagedCollection: vi
        .fn()
        .mockResolvedValue({ id: "mng1", name: "Managed", slug: "managed", managed: true }),
      getRedirects: vi.fn().mockResolvedValue([]),
      addRedirects: vi.fn().mockResolvedValue([]),
      removeRedirects: vi.fn().mockResolvedValue(undefined),
      setRedirectOrder: vi.fn().mockResolvedValue(undefined),
      getLocales: vi.fn().mockResolvedValue([]),
      getDefaultLocale: vi.fn().mockResolvedValue({ id: "en-US", language: "en", region: "US", name: "English (US)" }),
      getActiveLocale: vi.fn().mockResolvedValue({ id: "en-US", language: "en", region: "US", name: "English (US)" }),
      getLocalizationGroups: vi.fn().mockResolvedValue([]),
      setLocalizationData: vi.fn().mockResolvedValue(undefined),
      getBranches: vi.fn().mockResolvedValue([]),
      getBranch: vi
        .fn()
        .mockResolvedValue({ id: "br1", name: "main", isMain: true, createdAt: "2024-01-01", updatedAt: "2024-01-01" }),
      getActiveBranch: vi
        .fn()
        .mockResolvedValue({ id: "br1", name: "main", isMain: true, createdAt: "2024-01-01", updatedAt: "2024-01-01" }),
      createBranch: vi.fn().mockResolvedValue({
        id: "br2",
        name: "feature",
        isMain: false,
        createdAt: "2024-01-01",
        updatedAt: "2024-01-01",
      }),
      getCurrentUser: vi.fn().mockResolvedValue({ id: "user1", name: "Test User", email: "test@example.com" }),
      getChangedPaths: vi.fn().mockResolvedValue({ added: [], removed: [], modified: [] }),
      getChangeContributors: vi.fn().mockResolvedValue([]),
      publish: vi.fn().mockResolvedValue({ deployment: { id: "dep1" }, hostnames: ["preview.framer.website"] }),
      deploy: vi.fn().mockResolvedValue(undefined),
      getDeployment: vi.fn().mockResolvedValue({ id: "dep1", status: "ready", createdAt: "2024-01-01" }),
      listDeployments: vi.fn().mockResolvedValue([]),
    };

    (connect as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(mockSdkClient);
  });

  it("connects to Framer API", async () => {
    await client.connect();
    expect(connect).toHaveBeenCalledWith("https://framer.com/projects/test123", "test-api-key");
  });

  it("disconnects from Framer API", async () => {
    await client.connect();
    await client.disconnect();
    expect(mockSdkClient.disconnect).toHaveBeenCalled();
  });

  it("gets project info", async () => {
    await client.connect();
    const info = await client.getProjectInfo();
    expect(info).toEqual({ id: "test123", name: "Test Project", url: "https://test.framer.website" });
  });

  it("gets publish info", async () => {
    await client.connect();
    const info = await client.getPublishInfo();
    expect(info).toEqual({ deployedAt: "2024-01-01", deploymentId: "dep1", hostnames: ["test.framer.website"] });
  });

  it("gets collections", async () => {
    await client.connect();
    const collections = await client.getCollections();
    expect(Array.isArray(collections)).toBe(true);
  });

  it("gets redirects", async () => {
    await client.connect();
    const redirects = await client.getRedirects();
    expect(Array.isArray(redirects)).toBe(true);
  });

  it("gets locales", async () => {
    await client.connect();
    const locales = await client.getLocales();
    expect(Array.isArray(locales)).toBe(true);
  });

  it("gets branches", async () => {
    await client.connect();
    const branches = await client.getBranches();
    expect(Array.isArray(branches)).toBe(true);
  });

  it("gets current user", async () => {
    await client.connect();
    const user = await client.getCurrentUser();
    expect(user).toEqual({ id: "user1", name: "Test User", email: "test@example.com" });
  });

  it("throws if not connected", async () => {
    await expect(client.getProjectInfo()).rejects.toThrow("not connected");
  });
});
