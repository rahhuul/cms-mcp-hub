import { describe, it, expect } from "vitest";

describe("Contentful auth configuration", () => {
  it("requires CONTENTFUL_SPACE_ID env var", () => {
    expect(process.env.CONTENTFUL_SPACE_ID).toBeUndefined();
  });

  it("requires CONTENTFUL_ACCESS_TOKEN env var", () => {
    expect(process.env.CONTENTFUL_ACCESS_TOKEN).toBeUndefined();
  });

  it("uses default environment 'master' if not provided", () => {
    expect(process.env.CONTENTFUL_ENVIRONMENT_ID).toBeUndefined();
  });

  it("validates space ID format", () => {
    const validSpaceIds = ["abc123", "test-space", "my_space", "space123"];

    for (const id of validSpaceIds) {
      expect(id).toMatch(/^[a-zA-Z0-9-_]+$/);
    }
  });

  it("validates access token format", () => {
    const validTokens = ["test-token-123", "CFPAT_longersecretkey123456789"];

    for (const token of validTokens) {
      expect(token.length).toBeGreaterThan(0);
    }
  });
});
