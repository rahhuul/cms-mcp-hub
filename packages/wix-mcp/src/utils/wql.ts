/**
 * WQL (Wix Query Language) Migration Utility.
 * Provides compatibility layer for migrating from old SDK query builder to WQL.
 * Uses CompatLayerFactory from @cmsmcp/shared for dual-mode support.
 */

import { CompatLayerFactory, type CompatLayer } from "@cmsmcp/shared";
import type { Logger } from "@cmsmcp/shared";

export interface WQLQuery {
  filter?: Record<string, unknown>;
  sort?: Array<{ fieldName: string; order: "ASC" | "DESC" }>;
  limit?: number;
  offset?: number;
  fields?: string[];
  cursorPaging?: { limit: number; cursor?: string };
}

export interface WQLResult<T> {
  items: T[];
  pagingMetadata?: {
    total?: number;
    count?: number;
    hasNext?: boolean;
    cursors?: { next?: string };
  };
}

/**
 * Convert old SDK query builder params to WQL format.
 * Old: .eq('field', 'value').hasSome('tags', ['a']).limit(50).find()
 * New: { filter: { field: { $eq: 'value' }, tags: { $hasSome: ['a'] } }, limit: 50 }
 */
export function convertSdkToWql(params: Record<string, unknown>): WQLQuery {
  const wql: WQLQuery = {};

  // Handle filter object directly (already WQL format)
  if (params.filter && typeof params.filter === "object") {
    wql.filter = params.filter as Record<string, unknown>;
  }

  // Handle sort array
  if (params.sort && Array.isArray(params.sort)) {
    wql.sort = params.sort as Array<{ fieldName: string; order: "ASC" | "DESC" }>;
  }

  // Handle limit/offset
  if (typeof params.limit === "number") wql.limit = params.limit;
  if (typeof params.offset === "number") wql.offset = params.offset;

  // Handle fields
  if (params.fields && Array.isArray(params.fields)) {
    wql.fields = params.fields as string[];
  }

  // Handle cursor paging
  if (params.cursorPaging && typeof params.cursorPaging === "object") {
    wql.cursorPaging = params.cursorPaging as { limit: number; cursor?: string };
  }

  // Convert old SDK builder method params to WQL
  // These would come from chained method calls like .eq().hasSome().limit().find()
  if (params._sdkMethods) {
    const methods = params._sdkMethods as Array<{ method: string; args: unknown[] }>;
    wql.filter = buildFilterFromMethods(methods, wql.filter || {});
    if (typeof params.limit === "number") wql.limit = params.limit;
    if (typeof params.offset === "number") wql.offset = params.offset;
  }

  return wql;
}

/**
 * Build WQL filter from SDK method calls.
 */
function buildFilterFromMethods(
  methods: Array<{ method: string; args: unknown[] }>,
  existingFilter: Record<string, unknown> = {}
): Record<string, unknown> {
  const filter = { ...existingFilter };

  for (const { method, args } of methods) {
    switch (method) {
      case "eq":
      case "eqi":
        if (args.length >= 2) {
          filter[args[0] as string] = { $eq: args[1] };
        }
        break;
      case "ne":
        if (args.length >= 2) {
          filter[args[0] as string] = { $ne: args[1] };
        }
        break;
      case "gt":
        if (args.length >= 2) {
          filter[args[0] as string] = { $gt: args[1] };
        }
        break;
      case "gte":
        if (args.length >= 2) {
          filter[args[0] as string] = { $gte: args[1] };
        }
        break;
      case "lt":
        if (args.length >= 2) {
          filter[args[0] as string] = { $lt: args[1] };
        }
        break;
      case "lte":
        if (args.length >= 2) {
          filter[args[0] as string] = { $lte: args[1] };
        }
        break;
      case "contains":
        if (args.length >= 2) {
          filter[args[0] as string] = { $contains: args[1] };
        }
        break;
      case "containsi":
        if (args.length >= 2) {
          filter[args[0] as string] = { $containsi: args[1] };
        }
        break;
      case "startsWith":
        if (args.length >= 2) {
          filter[args[0] as string] = { $startsWith: args[1] };
        }
        break;
      case "hasSome":
        if (args.length >= 2) {
          const field = args[0] as string;
          const values = args[1] as unknown[];
          if (values.length === 1) {
            filter[field] = { $in: values };
          } else {
            filter[field] = { $hasSome: values };
          }
        }
        break;
      case "hasAll":
        if (args.length >= 2) {
          filter[args[0] as string] = { $hasAll: args[1] };
        }
        break;
      case "ascending":
        // Handled separately in sort
        break;
      case "descending":
        // Handled separately in sort
        break;
    }
  }

  return filter;
}

/**
 * Convert WQL result structure to old SDK result format.
 * Old: { items: T[], totalCount: number, hasNext(): boolean, next(): Promise }
 * New: { items: T[], pagingMetadata: { total, count, hasNext, cursors } }
 */
export function convertWqlToSdk<T>(wqlResult: WQLResult<T>): {
  items: T[];
  totalCount: number;
  hasNext: () => boolean;
  next: () => Promise<{ items: T[] }>;
} {
  const paging = wqlResult.pagingMetadata || {};
  const totalCount = paging.total ?? paging.count ?? wqlResult.items.length;
  const hasNext = paging.hasNext ?? false;
  const nextCursor = paging.cursors?.next;

  return {
    items: wqlResult.items,
    totalCount,
    hasNext: () => hasNext,
    next: async () => {
      if (!hasNext || !nextCursor) return { items: [] };
      // In real implementation, this would make a new request with cursor
      return { items: [] };
    },
  };
}

/**
 * Create a WQL compatibility layer for dual-mode support.
 */
export function createWQLCompatLayer(logger?: Logger): CompatLayer {
  return CompatLayerFactory.wixSdkToWql(logger);
}

/**
 * WQL Operator mapping for reference.
 */
export const WQL_OPERATORS = {
  // Equality
  eq: "$eq",
  eqi: "$eqi",
  ne: "$ne",

  // Comparison
  gt: "$gt",
  gte: "$gte",
  lt: "$lt",
  lte: "$lte",

  // String
  contains: "$contains",
  containsi: "$containsi",
  startsWith: "$startsWith",
  endsWith: "$endsWith",

  // Array
  hasSome: "$hasSome",  // multiple values
  hasAll: "$hasAll",    // all values must match
  in: "$in",            // single value in array

  // Null checks
  isNull: "$isNull",
  isNotNull: "$isNotNull",

  // Range
  between: "$between",
} as const;

/**
 * Build a WQL filter object with type-safe operators.
 */
export function buildWQLFilter(
  conditions: Array<{ field: string; operator: keyof typeof WQL_OPERATORS; value: unknown }>
): Record<string, unknown> {
  const filter: Record<string, unknown> = {};

  for (const { field, operator, value } of conditions) {
    const wqlOp = WQL_OPERATORS[operator];
    if (wqlOp) {
      filter[field] = { [wqlOp]: value };
    }
  }

  return filter;
}

/**
 * Build a WQL sort array.
 */
export function buildWQLSort(
  fields: Array<{ fieldName: string; order?: "ASC" | "DESC" }>
): Array<{ fieldName: string; order: "ASC" | "DESC" }> {
  return fields.map((f) => ({
    fieldName: f.fieldName,
    order: f.order || "ASC",
  }));
}

/**
 * Build WQL paging parameters.
 */
export function buildWQLPaging(
  limit: number,
  offset?: number,
  cursor?: string
): { limit: number; offset?: number; cursor?: string } {
  const paging: { limit: number; offset?: number; cursor?: string } = { limit };
  if (offset !== undefined) paging.offset = offset;
  if (cursor) paging.cursor = cursor;
  return paging;
}

/**
 * Build WQL cursor paging.
 */
export function buildWQLCursorPaging(limit: number, cursor?: string): { limit: number; cursor?: string } {
  const paging: { limit: number; cursor?: string } = { limit };
  if (cursor) paging.cursor = cursor;
  return paging;
}