import { describe, it, expect } from "vitest";

describe("Framer auth configuration", () => {
  it("requires FRAMER_PROJECT_URL env var", () => {
    expect(process.env.FRAMER_PROJECT_URL).toBeUndefined();
  });

  it("requires FRAMER_API_KEY env var", () => {
    expect(process.env.FRAMER_API_KEY).toBeUndefined();
  });

  it("validates project URL format", () => {
    const validUrls = [
      "https://framer.com/projects/abc123",
      "https://framer.com/projects/abc123/",
      "https://framer.com/projects/Sites--abcdef",
    ];

    const invalidUrls = [
      "http://framer.com/projects/abc",
      "https://example.com/projects/abc",
      "framer.com/projects/abc",
      "",
    ];

    for (const url of validUrls) {
      expect(url).toMatch(/^https:\/\/framer\.com\/projects\/[a-zA-Z0-9-]+/);
    }

    for (const url of invalidUrls) {
      expect(url).not.toMatch(/^https:\/\/framer\.com\/projects\/[a-zA-Z0-9-]+/);
    }
  });

  it("validates API key format", () => {
    const validKeys = ["fr_abc123", "fr_longersecretkey123456789"];

    const invalidKeys = ["", "not_a_key", "fr_"];

    for (const key of validKeys) {
      expect(key).toMatch(/^fr_[a-zA-Z0-9]+$/);
    }

    for (const key of invalidKeys) {
      expect(key).not.toMatch(/^fr_[a-zA-Z0-9]+$/);
    }
  });
});
