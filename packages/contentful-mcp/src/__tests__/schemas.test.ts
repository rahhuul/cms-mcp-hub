import { describe, it, expect } from "vitest";
import {
  GetSpaceInfoSchema,
  ListSpacesSchema,
  ListEnvironmentsSchema,
  GetEnvironmentSchema,
  CreateEnvironmentSchema,
  ListContentTypesSchema,
  GetContentTypeSchema,
  CreateContentTypeSchema,
  ListEntriesSchema,
  GetEntrySchema,
  CreateEntrySchema,
  UpdateEntrySchema,
  ListAssetsSchema,
  GetAssetSchema,
  ListWebhooksSchema,
  CreateWebhookSchema,
  ListLocalesSchema,
  ListReleasesSchema,
  CreateReleaseSchema,
} from "../schemas/index.js";

describe("Space schemas", () => {
  it("GetSpaceInfoSchema accepts empty object", () => {
    const result = GetSpaceInfoSchema.parse({});
    expect(result).toEqual({});
  });

  it("ListSpacesSchema applies defaults", () => {
    const result = ListSpacesSchema.parse({});
    expect(result.limit).toBe(100);
    expect(result.skip).toBe(0);
  });
});

describe("Environment schemas", () => {
  it("ListEnvironmentsSchema accepts empty object", () => {
    const result = ListEnvironmentsSchema.parse({});
    expect(result).toEqual({});
  });

  it("GetEnvironmentSchema requires environment_id", () => {
    const result = GetEnvironmentSchema.parse({ environment_id: "master" });
    expect(result.environment_id).toBe("master");
  });

  it("CreateEnvironmentSchema validates required fields", () => {
    const result = CreateEnvironmentSchema.parse({
      environment_id: "staging",
      name: "Staging Environment",
    });
    expect(result.environment_id).toBe("staging");
    expect(result.name).toBe("Staging Environment");
  });

  it("CreateEnvironmentSchema validates environment_id length", () => {
    expect(() =>
      CreateEnvironmentSchema.parse({
        environment_id: "a".repeat(41),
        name: "Test",
      }),
    ).toThrow();
  });
});

describe("Content Type schemas", () => {
  it("ListContentTypesSchema applies defaults", () => {
    const result = ListContentTypesSchema.parse({});
    expect(result.limit).toBe(100);
    expect(result.skip).toBe(0);
  });

  it("GetContentTypeSchema requires content_type_id", () => {
    const result = GetContentTypeSchema.parse({ content_type_id: "blogPost" });
    expect(result.content_type_id).toBe("blogPost");
  });

  it("CreateContentTypeSchema validates required fields", () => {
    const result = CreateContentTypeSchema.parse({
      content_type_id: "blogPost",
      name: "Blog Post",
      displayField: "title",
      fields: [
        { id: "title", name: "Title", type: "Symbol", localized: false, required: true },
        { id: "body", name: "Body", type: "Text", localized: true, required: false },
      ],
    });
    expect(result.content_type_id).toBe("blogPost");
    expect(result.name).toBe("Blog Post");
    expect(result.fields).toHaveLength(2);
  });

  it("CreateContentTypeSchema validates content_type_id format", () => {
    expect(() =>
      CreateContentTypeSchema.parse({
        content_type_id: "invalid id!",
        name: "Test",
      }),
    ).toThrow();
  });
});

describe("Entry schemas", () => {
  it("ListEntriesSchema applies defaults", () => {
    const result = ListEntriesSchema.parse({});
    expect(result.limit).toBe(100);
    expect(result.skip).toBe(0);
    expect(result.include).toBe(1);
  });

  it("GetEntrySchema requires entry_id", () => {
    const result = GetEntrySchema.parse({ entry_id: "entry123" });
    expect(result.entry_id).toBe("entry123");
  });

  it("CreateEntrySchema validates required fields", () => {
    const result = CreateEntrySchema.parse({
      content_type_id: "blogPost",
      fields: {
        title: { "en-US": "Hello World" },
        body: { "en-US": "Content here" },
      },
    });
    expect(result.content_type_id).toBe("blogPost");
    expect(result.fields.title["en-US"]).toBe("Hello World");
  });

  it("UpdateEntrySchema requires entry_id", () => {
    const result = UpdateEntrySchema.parse({ entry_id: "entry123" });
    expect(result.entry_id).toBe("entry123");
  });
});

describe("Asset schemas", () => {
  it("ListAssetsSchema applies defaults", () => {
    const result = ListAssetsSchema.parse({});
    expect(result.limit).toBe(100);
    expect(result.skip).toBe(0);
  });

  it("GetAssetSchema requires asset_id", () => {
    const result = GetAssetSchema.parse({ asset_id: "asset123" });
    expect(result.asset_id).toBe("asset123");
  });
});

describe("Webhook schemas", () => {
  it("ListWebhooksSchema accepts empty object", () => {
    const result = ListWebhooksSchema.parse({});
    expect(result).toEqual({});
  });

  it("CreateWebhookSchema validates required fields", () => {
    const result = CreateWebhookSchema.parse({
      name: "Entry Published",
      url: "https://example.com/webhook",
      topics: ["Entry.publish"],
    });
    expect(result.name).toBe("Entry Published");
    expect(result.url).toBe("https://example.com/webhook");
    expect(result.topics).toEqual(["Entry.publish"]);
  });
});

describe("Locale schemas", () => {
  it("ListLocalesSchema accepts empty object", () => {
    const result = ListLocalesSchema.parse({});
    expect(result).toEqual({});
  });
});

describe("Release schemas", () => {
  it("ListReleasesSchema applies defaults", () => {
    const result = ListReleasesSchema.parse({});
    expect(result.limit).toBe(100);
    expect(result.skip).toBe(0);
  });

  it("CreateReleaseSchema validates required fields", () => {
    const result = CreateReleaseSchema.parse({
      name: "Release v1.0",
      actions: [{ entity: { sys: { type: "Entry", linkType: "Entry", id: "entry1" } }, action: "publish" }],
    });
    expect(result.name).toBe("Release v1.0");
    expect(result.actions).toHaveLength(1);
  });
});
