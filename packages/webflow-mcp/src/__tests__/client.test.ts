import { describe, it, expect, vi, beforeEach } from "vitest";
import { WebflowClient } from "../api/client.js";

vi.mock("@cmsmcp/shared", () => {
  const mockRequest = vi.fn();
  const mockApiClient = { request: mockRequest };
  const mockCreateLogger = () => ({
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
  });
  const MockApiClient = vi.fn().mockImplementation(() => mockApiClient);

  return {
    createLogger: mockCreateLogger,
    ApiClient: MockApiClient,
  };
});

import { ApiClient } from "@cmsmcp/shared";

describe("WebflowClient", () => {
  let client: WebflowClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new WebflowClient({
      apiToken: "test-api-token",
      baseUrl: "https://api.webflow.com/v2",
    });
  });

  it("constructs client with config", () => {
    expect(client).toBeInstanceOf(WebflowClient);
  });

  it("connects to Webflow API", async () => {
    const mockApiClient = ApiClient as unknown as {
      mock: { results: Array<{ value?: { request: ReturnType<typeof vi.fn> } }> };
    };
    mockApiClient.mock.results[0]?.value?.request?.mockResolvedValueOnce({ sites: [] });
    await client.connect();
    expect(ApiClient).toHaveBeenCalledWith(
      expect.objectContaining({
        baseUrl: "https://api.webflow.com/v2",
        headers: expect.objectContaining({
          Authorization: "Bearer test-api-token",
        }),
      }),
      expect.any(Object),
    );
  });

  it("disconnects from Webflow API", async () => {
    const mockApiClient = ApiClient as unknown as {
      mock: { results: Array<{ value?: { request: ReturnType<typeof vi.fn> } }> };
    };
    mockApiClient.mock.results[0]?.value?.request?.mockResolvedValueOnce({ sites: [] });
    await client.connect();
    await client.disconnect();
    expect(client).toBeDefined();
  });

  it("throws if not connected", async () => {
    await expect(client.listSites()).rejects.toThrow("not connected");
  });
});
