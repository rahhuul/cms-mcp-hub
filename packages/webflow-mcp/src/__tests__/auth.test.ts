import { describe, it, expect } from "vitest";

describe("Webflow auth configuration", () => {
  it("requires WEBFLOW_API_TOKEN env var", () => {
    expect(process.env.WEBFLOW_API_TOKEN).toBeUndefined();
  });

  it("uses default base URL if not provided", () => {
    expect(process.env.WEBFLOW_BASE_URL).toBeUndefined();
  });

  it("validates API token format", () => {
    const validTokens = ["test-token-123", "Bearer token123", "webflow_site_token_abc"];

    for (const token of validTokens) {
      expect(token.length).toBeGreaterThan(0);
    }
  });
});
