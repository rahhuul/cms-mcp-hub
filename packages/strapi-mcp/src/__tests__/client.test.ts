import { describe, it, expect, vi, beforeEach } from "vitest";
import { StrapiClient } from "../api/client.js";

vi.mock("@strapi/client", () => ({
  strapi: vi.fn(),
}));

vi.mock("@cmsmcp/shared", () => ({
  createLogger: () => ({
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
  }),
}));

const { strapi } = await import("@strapi/client");

describe("StrapiClient", () => {
  let client: StrapiClient;
  let mockSdkClient: Record<string, unknown>;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new StrapiClient({
      baseUrl: "http://localhost:1337/api",
      apiToken: "test-api-token",
    });

    mockSdkClient = {
      collection: vi.fn().mockReturnValue({
        find: vi.fn().mockResolvedValue({
          data: [],
          meta: { pagination: { page: 1, pageSize: 25, pageCount: 1, total: 0 } },
        }),
        findOne: vi.fn().mockResolvedValue({ data: null, meta: {} }),
        create: vi.fn().mockResolvedValue({ data: { documentId: "new1" }, meta: {} }),
        update: vi.fn().mockResolvedValue({ data: { documentId: "doc1" }, meta: {} }),
        delete: vi.fn().mockResolvedValue(undefined),
      }),
      single: vi.fn().mockReturnValue({
        find: vi.fn().mockResolvedValue({ data: { documentId: "single1" }, meta: {} }),
        update: vi.fn().mockResolvedValue({ data: { documentId: "single1" }, meta: {} }),
        delete: vi.fn().mockResolvedValue(undefined),
      }),
      files: {
        find: vi.fn().mockResolvedValue([]),
        findOne: vi.fn().mockResolvedValue({ id: 1, name: "test.jpg", url: "/uploads/test.jpg" }),
        update: vi.fn().mockResolvedValue({ id: 1, name: "updated.jpg" }),
        upload: vi.fn().mockResolvedValue([{ id: 1, name: "uploaded.jpg", url: "/uploads/uploaded.jpg" }]),
        delete: vi.fn().mockResolvedValue({ id: 1, name: "deleted.jpg" }),
      },
      fetch: vi.fn().mockResolvedValue({ data: [] }),
    };

    (strapi as unknown as ReturnType<typeof vi.fn>).mockReturnValue(mockSdkClient);
  });

  it("connects to Strapi API", async () => {
    await client.connect();
    expect(strapi).toHaveBeenCalledWith({
      baseURL: "http://localhost:1337/api",
      auth: "test-api-token",
    });
  });

  it("disconnects from Strapi API", async () => {
    await client.connect();
    await client.disconnect();
    expect(client).toBeDefined();
  });

  it("finds documents", async () => {
    await client.connect();
    const result = await client.findDocuments("articles");
    expect(result).toHaveProperty("data");
    expect(result).toHaveProperty("meta");
  });

  it("finds one document", async () => {
    await client.connect();
    const result = await client.findOneDocument("articles", "doc123");
    expect(result).toHaveProperty("data");
  });

  it("creates document", async () => {
    await client.connect();
    const result = await client.createDocument("articles", { title: "Test" });
    expect(result).toHaveProperty("data");
  });

  it("updates document", async () => {
    await client.connect();
    const result = await client.updateDocument("articles", "doc123", { title: "Updated" });
    expect(result).toHaveProperty("data");
  });

  it("deletes document", async () => {
    await client.connect();
    await expect(client.deleteDocument("articles", "doc123")).resolves.not.toThrow();
  });

  it("finds single type", async () => {
    await client.connect();
    const result = await client.findSingleType("homepage");
    expect(result).toHaveProperty("data");
  });

  it("finds files", async () => {
    await client.connect();
    const files = await client.findFiles();
    expect(Array.isArray(files)).toBe(true);
  });

  it("uploads file", async () => {
    await client.connect();
    const result = await client.uploadFile(new Blob(["test"]), { filename: "test.txt" });
    expect(Array.isArray(result)).toBe(true);
  });

  it("finds folders", async () => {
    await client.connect();
    const folders = await client.findFolders();
    expect(Array.isArray(folders)).toBe(true);
  });

  it("gets content type schemas", async () => {
    await client.connect();
    const schemas = await client.getContentTypeSchemas();
    expect(Array.isArray(schemas)).toBe(true);
  });

  it("finds users", async () => {
    await client.connect();
    const result = await client.findUsers();
    expect(result).toHaveProperty("data");
  });

  it("finds roles", async () => {
    await client.connect();
    const result = await client.findRoles();
    expect(result).toHaveProperty("data");
  });

  it("finds API tokens", async () => {
    await client.connect();
    const result = await client.findApiTokens();
    expect(result).toHaveProperty("data");
  });

  it("generic fetch", async () => {
    await client.connect();
    const result = await client.fetch("/api/articles");
    expect(result).toHaveProperty("data");
  });

  it("throws if not connected", async () => {
    await expect(client.findDocuments("articles")).rejects.toThrow("not connected");
  });
});
