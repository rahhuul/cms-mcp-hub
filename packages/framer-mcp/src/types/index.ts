/**
 * Type definitions for Framer Server API
 */

export interface FramerConfig {
  projectUrl: string;
  apiKey: string;
}

export interface FramerProjectInfo {
  id: string;
  name: string;
  url: string;
}

export interface FramerPublishInfo {
  deployedAt: string;
  deploymentId: string;
  hostnames: string[];
}

export interface FramerCollection {
  id: string;
  name: string;
  slug: string;
  managed: boolean;
  fields: FramerField[];
  itemCount: number;
}

export interface FramerField {
  id: string;
  name: string;
  type: FramerFieldType;
  required?: boolean;
  options?: FramerFieldOption[];
  slugFieldBasedOn?: string;
  displayTime?: boolean;
  referencedCollectionId?: string;
}

export type FramerFieldType =
  | "boolean"
  | "number"
  | "string"
  | "formattedText"
  | "date"
  | "enum"
  | "array"
  | "image"
  | "file"
  | "reference"
  | "multiReference"
  | "unsupported";

export interface FramerFieldOption {
  id: string;
  name: string;
  color?: string;
}

export interface FramerCollectionItem {
  id: string;
  nodeId?: string;
  slug: string;
  draft: boolean;
  createdAt: string;
  updatedAt: string;
  fieldData: Record<string, FramerFieldValue>;
}

export type FramerFieldValue =
  | { type: "string"; value: string }
  | { type: "number"; value: number }
  | { type: "boolean"; value: boolean }
  | { type: "date"; value: string }
  | { type: "enum"; value: string }
  | { type: "array"; value: FramerFieldValue[] }
  | { type: "formattedText"; value: string }
  | { type: "image"; value: FramerAssetValue }
  | { type: "file"; value: FramerAssetValue }
  | { type: "reference"; value: string }
  | { type: "multiReference"; value: string[] }
  | { type: "unsupported"; value: unknown };

export interface FramerAssetValue {
  url: string;
  filename?: string;
  size?: number;
  mimeType?: string;
}

export interface FramerCollectionItemInput {
  id?: string;
  slug: string;
  fieldData?: Record<string, FramerFieldValue>;
}

export interface FramerDeployment {
  id: string;
  status: "pending" | "building" | "ready" | "error";
  url?: string;
  createdAt: string;
  completedAt?: string;
}

export interface FramerRedirect {
  id: string;
  from: string;
  to: string;
  statusCode: 301 | 302 | 307 | 308;
}

export interface FramerLocale {
  id: string;
  language: string;
  region?: string;
  name: string;
}

export interface FramerLocalizationGroup {
  id: string;
  type: string;
  sourceId: string;
  localizedValues: Record<string, Record<string, string>>;
}

export interface FramerBranch {
  id: string;
  name: string;
  isMain: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FramerUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

export interface FramerChangedPaths {
  added: string[];
  removed: string[];
  modified: string[];
}

export interface FramerDeployResult {
  deployment: FramerDeployment;
  hostnames: string[];
}
