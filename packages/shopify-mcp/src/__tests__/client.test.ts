import { describe, it, expect, vi, beforeEach } from "vitest";
import { ShopifyClient } from "../api/client.js";

vi.mock("@shopify/shopify-api", () => {
  const mockGet = vi.fn();
  const mockPost = vi.fn();
  const mockPut = vi.fn();
  const mockDelete = vi.fn();

  const MockRestClient = vi.fn().mockImplementation(() => ({
    get: mockGet,
    post: mockPost,
    put: mockPut,
    delete: mockDelete,
  }));

  return {
    shopifyApi: vi.fn(),
    RestClient: MockRestClient,
    ApiVersion: {},
  };
});

vi.mock("@cmsmcp/shared", () => ({
  createLogger: () => ({
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
  }),
}));

const { RestClient } = await import("@shopify/shopify-api");

describe("ShopifyClient", () => {
  let client: ShopifyClient;
  let mockRestClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    client = new ShopifyClient({
      shopDomain: "test-store.myshopify.com",
      accessToken: "test-access-token",
    });

    mockRestClient = {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
    };

    (RestClient as unknown as { mock: { results: Array<{ value?: typeof mockRestClient }> } }).mockImplementation(
      () => mockRestClient,
    );
  });

  it("constructs client with config", () => {
    expect(client).toBeInstanceOf(ShopifyClient);
  });

  it("connects to Shopify API", async () => {
    await client.connect();
    expect(RestClient).toHaveBeenCalledWith("test-store.myshopify.com", "test-access-token", "2026-10");
  });

  it("throws if not connected", async () => {
    await expect(client.listProducts()).rejects.toThrow("not connected");
  });

  it("disconnects from Shopify API", async () => {
    const mockRestClientInstance = (
      RestClient as unknown as { mock: { results: Array<{ value?: typeof mockRestClient }> } }
    ).mock.results[0]?.value;
    mockRestClientInstance?.get?.mockResolvedValueOnce({ body: { shop: {} } });
    await client.connect();
    await client.disconnect();
    expect(client).toBeDefined();
  });
});
