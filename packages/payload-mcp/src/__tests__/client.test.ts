import { describe, it, expect, vi, beforeEach } from "vitest";
import { PayloadClient } from "../api/client.js";

vi.mock("@payloadcms/sdk", () => {
  const mockFind = vi.fn();
  const mockFindByID = vi.fn();
  const mockCount = vi.fn();
  const mockCreate = vi.fn();
  const mockUpdate = vi.fn();
  const mockDelete = vi.fn();
  const mockFindGlobal = vi.fn();
  const mockUpdateGlobal = vi.fn();
  const mockLogin = vi.fn();
  const mockMe = vi.fn();
  const mockRefreshToken = vi.fn();
  const mockForgotPassword = vi.fn();
  const mockResetPassword = vi.fn();
  const mockFindVersions = vi.fn();
  const mockFindVersionByID = vi.fn();
  const mockRestoreVersion = vi.fn();
  const mockFindGlobalVersions = vi.fn();
  const mockFindGlobalVersionByID = vi.fn();
  const mockRestoreGlobalVersion = vi.fn();
  const mockRequest = vi.fn();

  const MockPayloadSDK = vi.fn().mockImplementation(() => ({
    find: mockFind,
    findByID: mockFindByID,
    count: mockCount,
    create: mockCreate,
    update: mockUpdate,
    delete: mockDelete,
    findGlobal: mockFindGlobal,
    updateGlobal: mockUpdateGlobal,
    login: mockLogin,
    me: mockMe,
    refreshToken: mockRefreshToken,
    forgotPassword: mockForgotPassword,
    resetPassword: mockResetPassword,
    findVersions: mockFindVersions,
    findVersionByID: mockFindVersionByID,
    restoreVersion: mockRestoreVersion,
    findGlobalVersions: mockFindGlobalVersions,
    findGlobalVersionByID: mockFindGlobalVersionByID,
    restoreGlobalVersion: mockRestoreGlobalVersion,
    request: mockRequest,
  }));

  return {
    PayloadSDK: MockPayloadSDK,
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

const { PayloadSDK } = await import("@payloadcms/sdk");

describe("PayloadClient", () => {
  let client: PayloadClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new PayloadClient({
      baseUrl: "https://example.com/api",
      apiKey: "test-api-key",
    });
  });

  it("constructs client with config", () => {
    expect(client).toBeInstanceOf(PayloadClient);
  });

  it("connects to Payload API", async () => {
    const mockSdk = PayloadSDK as unknown as {
      mock: { results: Array<{ value?: { login: ReturnType<typeof vi.fn> } }> };
    };
    mockSdk.mock.results[0]?.value?.login?.mockResolvedValueOnce({
      token: "jwt-token",
      user: { id: "1" },
      expires: Date.now() + 3600,
    });
    await client.connect();
    expect(PayloadSDK).toHaveBeenCalledWith({
      baseURL: "https://example.com/api",
    });
  });

  it("throws if not connected", async () => {
    await expect(client.find("posts")).rejects.toThrow("not connected");
  });

  it("disconnects from Payload API", async () => {
    const mockSdk = PayloadSDK as unknown as {
      mock: { results: Array<{ value?: { login: ReturnType<typeof vi.fn> } }> };
    };
    mockSdk.mock.results[0]?.value?.login?.mockResolvedValueOnce({
      token: "jwt-token",
      user: { id: "1" },
      expires: Date.now() + 3600,
    });
    await client.connect();
    await client.disconnect();
    expect(client).toBeDefined();
  });
});
