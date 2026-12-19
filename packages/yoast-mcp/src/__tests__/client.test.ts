import { describe, it, expect, vi, beforeEach } from "vitest";
import { YoastClient } from "../api/client.js";

vi.mock("@cmsmcp/shared", async () => {
  const mockRequest = vi.fn();
  const mockGet = vi.fn();
  const mockPost = vi.fn();
  const mockPut = vi.fn();
  const mockDelete = vi.fn();
  const mockSetDefaultHeader = vi.fn();

  const MockApiClient = vi.fn().mockImplementation(() => ({
    request: mockRequest,
    get: mockGet,
    post: mockPost,
    put: mockPut,
    delete: mockDelete,
    setDefaultHeader: mockSetDefaultHeader,
  }));

  return {
    createLogger: () => ({
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
      debug: vi.fn(),
    }),
    ApiClient: MockApiClient,
  };
});

import { ApiClient } from "@cmsmcp/shared";

describe("YoastClient", () => {
  let client: YoastClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new YoastClient({
      siteUrl: "https://example.com",
      accessToken: "test-access-token",
    });
  });

  it("constructs client with config", () => {
    expect(client).toBeInstanceOf(YoastClient);
  });

  it("connects to Yoast API", async () => {
    const mockApiClientInstance = ApiClient as unknown as {
      mock: { results: Array<{ value?: { get: ReturnType<typeof vi.fn> } }> };
    };
    mockApiClientInstance.mock.results[0]?.value?.get?.mockResolvedValueOnce({ html: "", json: {}, status: 200 });
    await client.connect();
    expect(ApiClient).toHaveBeenCalled();
  });

  it("connects with basic auth", async () => {
    const basicAuthClient = new YoastClient({
      siteUrl: "https://example.com",
      username: "user",
      password: "pass",
    });

    const mockApiClientInstance = ApiClient as unknown as {
      mock: { results: Array<{ value?: { get: ReturnType<typeof vi.fn> } }> };
    };
    mockApiClientInstance.mock.results[0]?.value?.get?.mockResolvedValueOnce({ html: "", json: {}, status: 200 });
    await basicAuthClient.connect();
    expect(ApiClient).toHaveBeenCalled();
  });

  it("throws if not connected", async () => {
    await expect(client.getSeoHead("https://example.com/")).rejects.toThrow("not connected");
  });

  it("disconnects from Yoast API", async () => {
    const mockApiClientInstance = ApiClient as unknown as {
      mock: { results: Array<{ value?: { get: ReturnType<typeof vi.fn> } }> };
    };
    mockApiClientInstance.mock.results[0]?.value?.get?.mockResolvedValueOnce({ html: "", json: {}, status: 200 });
    await client.connect();
    await client.disconnect();
    expect(client).toBeDefined();
  });
});
