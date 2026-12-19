import { describe, it, expect } from "vitest";
import {
  ListDocumentsSchema,
  GetDocumentSchema,
  CountDocumentsSchema,
  CreateDocumentSchema,
  UpdateDocumentSchema,
  UpdateBulkDocumentsSchema,
  DeleteDocumentSchema,
  DeleteBulkDocumentsSchema,
  GetGlobalSchema,
  UpdateGlobalSchema,
  UploadMediaSchema,
  ListVersionsSchema,
  GetVersionSchema,
  RestoreVersionSchema,
  ListGlobalVersionsSchema,
  GetGlobalVersionSchema,
  RestoreGlobalVersionSchema,
  AuthLoginSchema,
  AuthMeSchema,
  AuthRefreshSchema,
  AuthForgotPasswordSchema,
  AuthResetPasswordSchema,
  GenericRequestSchema,
} from "../schemas/index.js";

describe("Collection schemas", () => {
  it("ListDocumentsSchema applies defaults", () => {
    const result = ListDocumentsSchema.parse({ collection: "posts" });
    expect(result.collection).toBe("posts");
    expect(result.limit).toBe(100);
    expect(result.page).toBe(1);
    expect(result.depth).toBe(0);
    expect(result.draft).toBe(false);
  });

  it("GetDocumentSchema requires collection and id", () => {
    const result = GetDocumentSchema.parse({ collection: "posts", id: "123" });
    expect(result.collection).toBe("posts");
    expect(result.id).toBe("123");
  });

  it("CountDocumentsSchema applies defaults", () => {
    const result = CountDocumentsSchema.parse({ collection: "posts" });
    expect(result.collection).toBe("posts");
  });

  it("CreateDocumentSchema validates required fields", () => {
    const result = CreateDocumentSchema.parse({
      collection: "posts",
      data: { title: "Test Post", content: "Hello world" },
    });
    expect(result.collection).toBe("posts");
    expect(result.data.title).toBe("Test Post");
  });

  it("UpdateDocumentSchema validates required fields", () => {
    const result = UpdateDocumentSchema.parse({
      collection: "posts",
      id: "123",
      data: { title: "Updated Title" },
    });
    expect(result.id).toBe("123");
  });

  it("UpdateBulkDocumentsSchema validates where clause", () => {
    const result = UpdateBulkDocumentsSchema.parse({
      collection: "posts",
      where: { _status: { equals: "draft" } },
      data: { _status: "published" },
    });
    expect(result.where).toEqual({ _status: { equals: "draft" } });
  });

  it("DeleteDocumentSchema requires collection and id", () => {
    const result = DeleteDocumentSchema.parse({ collection: "posts", id: "123" });
    expect(result.collection).toBe("posts");
  });

  it("DeleteBulkDocumentsSchema validates where clause", () => {
    const result = DeleteBulkDocumentsSchema.parse({
      collection: "posts",
      where: { _status: { equals: "draft" } },
    });
    expect(result.where).toEqual({ _status: { equals: "draft" } });
  });
});

describe("Global schemas", () => {
  it("GetGlobalSchema requires slug", () => {
    const result = GetGlobalSchema.parse({ slug: "header" });
    expect(result.slug).toBe("header");
  });

  it("UpdateGlobalSchema validates required fields", () => {
    const result = UpdateGlobalSchema.parse({
      slug: "header",
      data: { title: "Site Header", navItems: [] },
    });
    expect(result.slug).toBe("header");
  });
});

describe("Media schemas", () => {
  it("UploadMediaSchema accepts file string", () => {
    const result = UploadMediaSchema.parse({ file: "https://example.com/image.jpg" });
    expect(result.file).toBe("https://example.com/image.jpg");
  });

  it("UploadMediaSchema accepts data object", () => {
    const result = UploadMediaSchema.parse({
      file: "base64string",
      data: { alt: "Test image" },
    });
    expect(result.data?.alt).toBe("Test image");
  });
});

describe("Version schemas", () => {
  it("ListVersionsSchema applies defaults", () => {
    const result = ListVersionsSchema.parse({ collection: "posts" });
    expect(result.collection).toBe("posts");
    expect(result.limit).toBe(100);
    expect(result.page).toBe(1);
  });

  it("GetVersionSchema requires collection and id", () => {
    const result = GetVersionSchema.parse({ collection: "posts", id: "ver123" });
    expect(result.collection).toBe("posts");
    expect(result.id).toBe("ver123");
  });

  it("RestoreVersionSchema requires collection and id", () => {
    const result = RestoreVersionSchema.parse({ collection: "posts", id: "ver123" });
    expect(result.collection).toBe("posts");
    expect(result.id).toBe("ver123");
  });
});

describe("Global version schemas", () => {
  it("ListGlobalVersionsSchema requires slug", () => {
    const result = ListGlobalVersionsSchema.parse({ slug: "header" });
    expect(result.slug).toBe("header");
  });

  it("GetGlobalVersionSchema requires slug and id", () => {
    const result = GetGlobalVersionSchema.parse({ slug: "header", id: "ver123" });
    expect(result.slug).toBe("header");
    expect(result.id).toBe("ver123");
  });

  it("RestoreGlobalVersionSchema requires slug and id", () => {
    const result = RestoreGlobalVersionSchema.parse({ slug: "header", id: "ver123" });
    expect(result.slug).toBe("header");
    expect(result.id).toBe("ver123");
  });
});

describe("Auth schemas", () => {
  it("AuthLoginSchema validates required fields", () => {
    const result = AuthLoginSchema.parse({
      collection: "users",
      email: "test@example.com",
      password: "password123",
    });
    expect(result.collection).toBe("users");
    expect(result.email).toBe("test@example.com");
  });

  it("AuthMeSchema requires collection", () => {
    const result = AuthMeSchema.parse({ collection: "users" });
    expect(result.collection).toBe("users");
  });

  it("AuthRefreshSchema requires collection", () => {
    const result = AuthRefreshSchema.parse({ collection: "users" });
    expect(result.collection).toBe("users");
  });

  it("AuthForgotPasswordSchema validates email", () => {
    const result = AuthForgotPasswordSchema.parse({
      collection: "users",
      email: "test@example.com",
    });
    expect(result.email).toBe("test@example.com");
  });

  it("AuthResetPasswordSchema validates required fields", () => {
    const result = AuthResetPasswordSchema.parse({
      collection: "users",
      password: "newpassword123",
      token: "reset-token-123",
    });
    expect(result.password).toBe("newpassword123");
    expect(result.token).toBe("reset-token-123");
  });
});

describe("Generic request schema", () => {
  it("GenericRequestSchema requires path", () => {
    const result = GenericRequestSchema.parse({ path: "/api/posts" });
    expect(result.path).toBe("/api/posts");
    expect(result.method).toBe("GET");
  });

  it("GenericRequestSchema accepts all methods", () => {
    const result = GenericRequestSchema.parse({
      path: "/api/posts",
      method: "POST",
      json: { data: { title: "Test" } },
    });
    expect(result.method).toBe("POST");
    expect(result.json).toEqual({ data: { title: "Test" } });
  });
});
