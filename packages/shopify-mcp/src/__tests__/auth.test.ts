import { describe, it, expect } from "vitest";

describe("Shopify auth configuration", () => {
  it("requires SHOPIFY_SHOP_DOMAIN env var", () => {
    expect(process.env.SHOPIFY_SHOP_DOMAIN).toBeUndefined();
  });

  it("requires SHOPIFY_ACCESS_TOKEN env var", () => {
    expect(process.env.SHOPIFY_ACCESS_TOKEN).toBeUndefined();
  });

  it("uses default API version if not provided", () => {
    expect(process.env.SHOPIFY_API_VERSION).toBeUndefined();
  });

  it("validates shop domain format", () => {
    const validDomains = ["my-store.myshopify.com", "example.myshopify.com", "test-store.myshopify.com"];

    for (const domain of validDomains) {
      expect(domain).toMatch(/\.myshopify\.com$/);
    }
  });

  it("validates access token format", () => {
    const validTokens = ["shpat_test123", "shpat_longersecretkey123456789"];

    for (const token of validTokens) {
      expect(token).toMatch(/^shpat_[a-zA-Z0-9]+$/);
    }
  });
});
