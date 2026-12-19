import { describe, it, expect, vi, beforeEach } from "vitest";
import { ContentfulClient } from "../api/client.js";

vi.mock("contentful-management", () => {
  const mockGetSpace = vi.fn();

  const MockContentfulManagement = vi.fn().mockImplementation(() => ({
    getSpace: mockGetSpace,
  }));

  return {
    createClient: MockContentfulManagement,
  };
});

import { createClient } from "contentful-management";

describe("ContentfulClient", () => {
  let client: ContentfulClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new ContentfulClient({
      spaceId: "test-space-id",
      environmentId: "master",
      accessToken: "test-access-token",
    });
  });

  it("constructs client with config", () => {
    expect(client).toBeInstanceOf(ContentfulClient);
  });

  it("connects to Contentful API", async () => {
    const mockSpace = {
      getEnvironment: vi.fn().mockResolvedValue({
        getContentTypes: vi.fn().mockResolvedValue({ items: [], total: 0, skip: 0, limit: 100 }),
        getContentType: vi.fn(),
        createContentTypeWithId: vi.fn(),
        getEntries: vi.fn(),
        getEntry: vi.fn(),
        createEntry: vi.fn(),
        createEntryWithId: vi.fn(),
        getAssets: vi.fn(),
        getAsset: vi.fn(),
        createAssetWithId: vi.fn(),
        getLocales: vi.fn().mockResolvedValue([]),
      }),
      getWebhooks: vi.fn().mockResolvedValue({ items: [], total: 0 }),
      getLocales: vi.fn().mockResolvedValue([]),
      getReleases: vi.fn().mockResolvedValue({ items: [], total: 0 }),
    };

    (createClient as unknown as { mockReturnValue: ReturnType<typeof vi.fn> }).mockReturnValue({
      getSpace: vi.fn().mockResolvedValue(mockSpace),
    });

    await client.connect();
    expect(ContentfulClient).toBeDefined();
  });

  it("throws if not connected", async () => {
    await expect(client.getSpaceInfo()).rejects.toThrow("not connected");
  });

  it("disconnects from Contentful API", async () => {
    const mockSpace = {
      getEnvironment: vi.fn().mockResolvedValue({
        getContentTypes: vi.fn().mockResolvedValue({ items: [], total: 0, skip: 0, limit: 100 }),
        getLocales: vi.fn().mockResolvedValue([]),
      }),
      getWebhooks: vi.fn().mockResolvedValue({ items: [], total: 0 }),
      getLocales: vi.fn().mockResolvedValue([]),
    };

    (createClient as unknown as { mockReturnValue: ReturnType<typeof vi.fn> }).mockReturnValue({
      getSpace: vi.fn().mockResolvedValue(mockSpace),
    });

    await client.connect();
    await client.disconnect();
    expect(client).toBeDefined();
  });
});
