/**
 * Type definitions for Webflow Data API v2
 */

export interface WebflowConfig {
  apiToken: string;
  baseUrl?: string;
}

export interface WebflowCollection {
  id: string;
  name: string;
  slug: string;
  singularName: string;
  description?: string;
  fields: WebflowField[];
  itemCount?: number;
  createdOn: string;
  lastUpdated: string;
}

export interface WebflowField {
  id: string;
  name: string;
  slug: string;
  type: WebflowFieldType;
  isRequired: boolean;
  helpText?: string;
  defaultValue?: string;
  validation?: WebflowFieldValidation;
  referenceCollectionId?: string;
  referenceFieldId?: string;
  options?: WebflowFieldOption[];
}

export type WebflowFieldType =
  | "PlainText"
  | "RichText"
  | "Image"
  | "MultiImage"
  | "Video"
  | "Link"
  | "Email"
  | "Phone"
  | "Number"
  | "Date"
  | "DateTime"
  | "DateOnly"
  | "TimeOnly"
  | "Option"
  | "MultiOption"
  | "Reference"
  | "MultiReference"
  | "File"
  | "Color"
  | "Boolean"
  | "Display";

export interface WebflowFieldValidation {
  maxLength?: number;
  minLength?: number;
  maxValue?: number;
  minValue?: number;
  pattern?: string;
}

export interface WebflowFieldOption {
  id: string;
  name: string;
  slug: string;
  color?: string;
}

export interface WebflowCollectionItem {
  id: string;
  fieldData: Record<string, unknown>;
  cmsLocaleId?: string;
  isArchived: boolean;
  isDraft: boolean;
  lastPublished: string | null;
  lastUpdated: string;
  createdOn: string;
  slug?: string;
}

export interface WebflowCollectionItemCreate {
  fieldData: Record<string, unknown>;
  id?: string;
  cmsLocaleIds?: string[];
  allCmsLocales?: boolean;
  isArchived?: boolean;
  isDraft?: boolean;
}

export interface WebflowCollectionItemUpdate {
  id: string;
  fieldData: Record<string, unknown>;
  cmsLocaleIds?: string[];
}

export interface WebflowCollectionItemDelete {
  id: string;
  cmsLocaleIds?: string[];
}

export interface WebflowPublishRequest {
  itemIds: string[];
  cmsLocaleIds?: string[];
}

export interface WebflowUnpublishRequest {
  itemIds: string[];
  cmsLocaleIds?: string[];
}

export interface WebflowSite {
  id: string;
  name: string;
  shortName: string;
  domains: string[];
  lastPublished?: string;
  createdOn: string;
  lastUpdated: string;
  timezone: string;
  locale: string;
  customCode?: {
    head?: string;
    body?: string;
  };
}

export interface WebflowLocale {
  id: string;
  name: string;
  displayName: string;
  isPrimary: boolean;
  isEnabled: boolean;
}

export interface WebflowAsset {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  url: string;
  altText?: string;
  width?: number;
  height?: number;
  folderId?: string;
  createdOn: string;
  lastUpdated: string;
}

export interface WebflowAssetFolder {
  id: string;
  name: string;
  parentId?: string;
  createdOn: string;
  lastUpdated: string;
}

export interface WebflowForm {
  id: string;
  name: string;
  siteId: string;
  pageId?: string;
  createdOn: string;
  lastUpdated: string;
}

export interface WebflowFormSubmission {
  id: string;
  formId: string;
  siteId: string;
  pageId?: string;
  data: Record<string, unknown>;
  submittedOn: string;
}

export interface WebflowWebhook {
  id: string;
  triggerType: string;
  url: string;
  description?: string;
  isEnabled: boolean;
  filter?: Record<string, unknown>;
  createdOn: string;
  lastUpdated: string;
}

export interface WebflowProduct {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: {
    value: number;
    unit: string;
  };
  sku?: string;
  isArchived: boolean;
  isDraft: boolean;
  cmsLocaleId?: string;
  fieldData: Record<string, unknown>;
  createdOn: string;
  lastUpdated: string;
}

export interface WebflowOrder {
  id: string;
  siteId: string;
  status: string;
  currency: string;
  total: number;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  customerInfo: {
    email: string;
    name: string;
    phone?: string;
  };
  shippingAddress?: {
    name: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  billingAddress?: {
    name: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  lineItems: Array<{
    productId: string;
    name: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  createdOn: string;
  lastUpdated: string;
}

export interface WebflowPaginatedResponse<T> {
  items: T[];
  pagination?: {
    limit: number;
    offset: number;
    total: number;
  };
  cursor?: string;
}
