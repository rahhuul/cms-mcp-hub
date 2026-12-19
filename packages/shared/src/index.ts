/**
 * @cmsmcp/shared — Common utilities for CMS MCP Hub
 */

// API Client
export { ApiClient } from "./api-client.js";
export type {
  EnhancedApiClientConfig,
  VersionInfo,
  TransportType,
  CompatResult,
} from "./api-client.js";

// Errors
export { ApiError, ConfigError, formatError, getSuggestion, isRetryableStatus, mcpError, mcpSuccess } from "./errors.js";

// Pagination
export {
  DEFAULT_PAGE_LIMIT,
  MAX_PAGE_LIMIT,
  PaginationSchema,
  fetchAllPages,
  paginate,
  paginationToQuery,
  toPageParams,
} from "./pagination.js";

// Rate Limiter
export { RateLimiter } from "./rate-limiter.js";

// Logger
export { Logger, createLogger } from "./logger.js";

// Environment
export { requireEnv, optionalEnv, optionalEnvInt } from "./env.js";

// Version Detector
export { VersionDetector, createVersionDetector } from "./version-detector.js";
export type {
  PlatformVersion,
  VersionDetectionConfig,
} from "./version-detector.js";

// Compat Layer
export { CompatLayer, createCompatLayer, CompatLayerFactory, KnownCompatLayers } from "./compat-layer.js";
export type {
  CompatMode,
  CompatLayerConfig,
  LegacyAdapter,
  ModernAdapter,
  CompatResult as CompatLayerResult,
} from "./compat-layer.js";

// Feature Flags
export { FeatureFlags, createFeatureFlags, withFeatureFlag, ifFeatureEnabled } from "./feature-flags.js";
export type {
  FeatureFlagConfig,
  FeatureFlagState,
  FeatureFlagsOptions,
} from "./feature-flags.js";

// WebSocket Transport
export { WebSocketTransport, createWebSocketTransport, WebSocketTransportFactory } from "./websocket-transport.js";
export type {
  WebSocketTransportConfig,
  WebSocketMessage,
  WebSocketMessageHandler,
  WebSocketErrorHandler,
  WebSocketCloseHandler,
  WebSocketOpenHandler,
  WebSocketTransportEvents,
} from "./websocket-transport.js";

// SSE Transport
export { SSETransport, createSSETransport, SSETransportFactory } from "./sse-transport.js";
export type {
  SSETransportConfig,
  SSEMessage,
  SSEMessageHandler,
  SSEErrorHandler,
  SSEOpenHandler,
  SSETransportEvents,
} from "./sse-transport.js";

// Deprecation Calendar
export { DeprecationCalendar, createDeprecationCalendar } from "./deprecation-calendar.js";
export type {
  DeprecationEntry,
  DeprecationAlert,
  DeprecationCalendarConfig,
} from "./deprecation-calendar.js";

// Types
export type {
  ApiClientConfig,
  ApiErrorDetails,
  LogEntry,
  LogLevel,
  McpErrorContent,
  McpToolResponse,
  PaginatedResponse,
  PaginationParams,
  RequestOptions,
} from "./types/index.js";
