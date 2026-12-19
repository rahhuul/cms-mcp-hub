/**
 * Type definitions for Contentful Management API
 */

export interface ContentfulConfig {
  spaceId: string;
  environmentId: string;
  accessToken: string;
  host?: string;
}

export interface ContentfulSys {
  type: string;
  id: string;
  version: number;
  createdAt: string;
  updatedAt: string;
  createdBy?: { sys: { type: string; linkType: string; id: string } };
  updatedBy?: { sys: { type: string; linkType: string; id: string } };
  publishedAt?: string;
  publishedBy?: { sys: { type: string; linkType: string; id: string } };
  firstPublishedAt?: string;
  publishedCounter?: number;
  space?: { sys: { type: string; linkType: string; id: string } };
  environment?: { sys: { type: string; linkType: string; id: string } };
  contentType?: { sys: { type: string; linkType: string; id: string } };
  locale?: string;
}

export interface ContentfulMetadata {
  tags?: Array<{ sys: { type: string; linkType: string; id: string } }>;
  concepts?: Array<{ sys: { type: string; linkType: string; id: string } }>;
}

export interface ContentfulEntry<T = Record<string, unknown>> {
  sys: ContentfulSys;
  metadata?: ContentfulMetadata;
  fields: T;
}

export interface ContentfulAsset {
  sys: ContentfulSys;
  fields: {
    title: Record<string, string>;
    description?: Record<string, string>;
    file: Record<
      string,
      {
        fileName: string;
        contentType: string;
        details: {
          size: number;
          image?: { width: number; height: number };
        };
        url: string;
      }
    >;
  };
}

export interface ContentfulContentType {
  sys: ContentfulSys;
  name: string;
  description?: string;
  displayField?: string;
  fields: ContentfulField[];
}

export interface ContentfulField {
  id: string;
  name: string;
  type: string;
  localized: boolean;
  required: boolean;
  disabled?: boolean;
  omitted?: boolean;
  validations?: ContentfulValidation[];
  defaultValue?: Record<string, unknown>;
  items?: { type: string; validations?: ContentfulValidation[] };
  linkType?: string;
}

export interface ContentfulValidation {
  linkContentType?: string[];
  in?: unknown[];
  linkMimetypeGroup?: string[];
  size?: { min?: number; max?: number };
  range?: { min?: number; max?: number };
  regexp?: { pattern: string; flags?: string };
  prohibitRegexp?: { pattern: string; flags?: string };
  unique?: boolean;
  dateRange?: { min?: string; max?: string };
  assetImageDimensions?: { width?: { min?: number; max?: number }; height?: { min?: number; max?: number } };
  assetFileSize?: { min?: number; max?: number };
  enabledNodeTypes?: string[];
  enabledMarks?: string[];
}

export interface ContentfulSpace {
  sys: ContentfulSys;
  name: string;
  defaultLocale: string;
  locales: ContentfulLocale[];
}

export interface ContentfulLocale {
  code: string;
  name: string;
  default: boolean;
  optional?: boolean;
  contentDeliveryApi?: boolean;
  contentManagementApi?: boolean;
}

export interface ContentfulEnvironment {
  sys: ContentfulSys;
  name: string;
}

export interface ContentfulWebhook {
  sys: ContentfulSys;
  name: string;
  url: string;
  topics: string[];
  filters?: Record<string, unknown>[];
  transformation?: { headers?: Record<string, string>; body?: string };
  headers?: Record<string, string>;
  httpBasicUsername?: string;
  httpBasicPassword?: string;
}

export interface ContentfulCollection<T> {
  sys: { type: "Array" };
  total: number;
  skip: number;
  limit: number;
  items: T[];
  pages?: { next?: string; prev?: string };
}

export interface ContentfulQueryParams {
  content_type?: string;
  select?: string;
  locale?: string;
  include?: number;
  limit?: number;
  skip?: number;
  order?: string;
  "fields.slug[match]"?: string;
  "fields.slug[eq]"?: string;
  "sys.id[in]"?: string;
  "sys.id[nin]"?: string;
  "metadata.tags.sys.id[in]"?: string;
  "fields.fieldId[match]"?: string;
  "fields.fieldId[eq]"?: string;
  "metadata.tags.sys.id[all]"?: string;
  "metadata.concepts.sys.id[in]"?: string;
  "sys.contentType.sys.id[eq]"?: string;
  "sys.contentType.sys.id[in]"?: string;
  "sys.publishedVersion[exists]"?: boolean;
  "sys.updatedAt[lt]"?: string;
  "sys.updatedAt[lte]"?: string;
  "sys.updatedAt[gt]"?: string;
  "sys.updatedAt[gte]"?: string;
  "sys.publishedAt[lt]"?: string;
  "sys.publishedAt[lte]"?: string;
  "sys.publishedAt[gt]"?: string;
  "sys.publishedAt[gte]"?: string;
  "metadata.tags.sys.id[exists]"?: boolean;
  "metadata.concepts.sys.id[exists]"?: boolean;
  cursor?: boolean;
  pageNext?: string;
  pagePrev?: string;
}

export interface ContentfulWebhookTopic {
  name: string;
  description: string;
}

export interface ContentfulUpload {
  sys: { type: string; id: string };
  fields: {
    file: {
      fileName: string;
      contentType: string;
      upload: string;
      uploadFrom?: { sys: { type: string; linkType: string; id: string } };
    };
  };
}

export interface ContentfulRelease {
  sys: ContentfulSys;
  name: string;
  status: "draft" | "scheduled" | "published" | "archived";
  scheduledAt?: string;
  releasedAt?: string;
  actions: Array<{
    entity: { sys: { type: string; linkType: string; id: string } };
    action: "publish" | "unpublish" | "archive" | "unarchive";
    plannedAt?: string;
  }>;
}
