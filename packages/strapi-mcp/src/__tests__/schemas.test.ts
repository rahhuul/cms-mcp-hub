import { describe, it, expect } from "vitest";
import {
  ListDocumentsSchema,
  GetDocumentSchema,
  CreateDocumentSchema,
  UpdateDocumentSchema,
  DeleteDocumentSchema,
  GetSingleTypeSchema,
  UpdateSingleTypeSchema,
  ListFilesSchema,
  GetFileSchema,
  UploadFileSchema,
  ListFoldersSchema,
  GetFolderSchema,
  ListContentTypesSchema,
  GetContentTypeSchema,
  ListUsersSchema,
  GetUserSchema,
  ListRolesSchema,
  ListApiTokensSchema,
  GenericFetchSchema,
} from "../schemas/index.js";

describe("Collection schemas", () => {
  it("ListDocumentsSchema applies defaults", () => {
    const result = ListDocumentsSchema.parse({ collection_uid: "articles" });
    expect(result.collection_uid).toBe("articles");
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(25);
  });

  it("GetDocumentSchema requires collection_uid and document_id", () => {
    const result = GetDocumentSchema.parse({ collection_uid: "articles", document_id: "doc123" });
    expect(result.collection_uid).toBe("articles");
    expect(result.document_id).toBe("doc123");
  });

  it("CreateDocumentSchema requires collection_uid and data", () => {
    const result = CreateDocumentSchema.parse({
      collection_uid: "articles",
      data: { title: "Test", content: "Hello" },
    });
    expect(result.collection_uid).toBe("articles");
    expect(result.data.title).toBe("Test");
  });

  it("UpdateDocumentSchema requires collection_uid and document_id", () => {
    const result = UpdateDocumentSchema.parse({
      collection_uid: "articles",
      document_id: "doc123",
      data: { title: "Updated" },
    });
    expect(result.document_id).toBe("doc123");
  });

  it("DeleteDocumentSchema requires collection_uid and document_id", () => {
    const result = DeleteDocumentSchema.parse({ collection_uid: "articles", document_id: "doc123" });
    expect(result.collection_uid).toBe("articles");
    expect(result.document_id).toBe("doc123");
  });
});

describe("Single type schemas", () => {
  it("GetSingleTypeSchema requires single_type_uid", () => {
    const result = GetSingleTypeSchema.parse({ single_type_uid: "homepage" });
    expect(result.single_type_uid).toBe("homepage");
  });

  it("UpdateSingleTypeSchema requires single_type_uid and data", () => {
    const result = UpdateSingleTypeSchema.parse({
      single_type_uid: "homepage",
      data: { title: "New Homepage" },
    });
    expect(result.single_type_uid).toBe("homepage");
  });
});

describe("Media schemas", () => {
  it("ListFilesSchema applies defaults", () => {
    const result = ListFilesSchema.parse({});
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(25);
  });

  it("GetFileSchema accepts string or number ID", () => {
    const result1 = GetFileSchema.parse({ file_id: "123" });
    const result2 = GetFileSchema.parse({ file_id: 123 });
    expect(result1.file_id).toBe("123");
    expect(result2.file_id).toBe(123);
  });

  it("UploadFileSchema requires file or buffer", () => {
    expect(() => UploadFileSchema.parse({})).toThrow();
  });

  it("UploadFileSchema accepts file object", () => {
    const file = new Blob(["test"], { type: "text/plain" });
    const result = UploadFileSchema.parse({ file });
    expect(result.file).toBe(file);
  });

  it("UploadFileSchema accepts buffer with filename and mimetype", () => {
    const buffer = Buffer.from("test");
    const result = UploadFileSchema.parse({ buffer, filename: "test.txt", mimetype: "text/plain" });
    expect(result.buffer).toBe(buffer);
    expect(result.filename).toBe("test.txt");
  });
});

describe("Folder schemas", () => {
  it("ListFoldersSchema applies defaults", () => {
    const result = ListFoldersSchema.parse({});
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(25);
  });

  it("GetFolderSchema accepts string or number ID", () => {
    const result1 = GetFolderSchema.parse({ folder_id: "123" });
    const result2 = GetFolderSchema.parse({ folder_id: 123 });
    expect(result1.folder_id).toBe("123");
    expect(result2.folder_id).toBe(123);
  });
});

describe("Content type schemas", () => {
  it("ListContentTypesSchema accepts empty object", () => {
    const result = ListContentTypesSchema.parse({});
    expect(result).toEqual({});
  });

  it("GetContentTypeSchema requires uid", () => {
    const result = GetContentTypeSchema.parse({ uid: "api::article.article" });
    expect(result.uid).toBe("api::article.article");
  });
});

describe("Users & Permissions schemas", () => {
  it("ListUsersSchema applies defaults", () => {
    const result = ListUsersSchema.parse({});
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(25);
  });

  it("GetUserSchema accepts string or number ID", () => {
    const result1 = GetUserSchema.parse({ user_id: "123" });
    const result2 = GetUserSchema.parse({ user_id: 123 });
    expect(result1.user_id).toBe("123");
    expect(result2.user_id).toBe(123);
  });

  it("ListRolesSchema applies defaults", () => {
    const result = ListRolesSchema.parse({});
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(25);
  });

  it("ListApiTokensSchema applies defaults", () => {
    const result = ListApiTokensSchema.parse({});
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(25);
  });
});

describe("Generic schemas", () => {
  it("GenericFetchSchema requires path", () => {
    const result = GenericFetchSchema.parse({ path: "/api/articles" });
    expect(result.path).toBe("/api/articles");
    expect(result.method).toBe("GET");
  });

  it("GenericFetchSchema accepts all methods", () => {
    const result = GenericFetchSchema.parse({
      path: "/api/articles",
      method: "POST",
      body: { data: { title: "Test" } },
    });
    expect(result.method).toBe("POST");
    expect(result.body).toEqual({ data: { title: "Test" } });
  });
});
