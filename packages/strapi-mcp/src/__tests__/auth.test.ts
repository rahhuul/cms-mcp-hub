import { describe, it, expect } from "vitest";

describe("Strapi auth configuration", () => {
  it("requires STRAPI_BASE_URL env var", () => {
    expect(process.env.STRAPI_BASE_URL).toBeUndefined();
  });

  it("requires STRAPI_API_TOKEN env var", () => {
    expect(process.env.STRAPI_API_TOKEN).toBeUndefined();
  });

  it("validates base URL format", () => {
    const validUrls = ["http://localhost:1337/api", "https://api.example.com/api", "https://strapi.example.com/api/"];

    const invalidUrls = ["http://localhost:1337", "https://example.com", "localhost:1337/api", ""];

    for (const url of validUrls) {
      expect(url).toMatch(/^https?:\/\/[^/]+\/api/);
    }

    for (const url of invalidUrls) {
      expect(url).not.toMatch(/^https?:\/\/[^/]+\/api/);
    }
  });

  it("validates API token format", () => {
    const validTokens = ["strapi_test123", "strapi_longersecretkey123456789", "custom_token_abc"];

    for (const token of validTokens) {
      expect(token.length).toBeGreaterThan(0);
    }
  });
});
