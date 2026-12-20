// Yaxa Server Suite - 100% Peer-Dependency-Free SvelteKit Server Hooks, Endpoints, OpenAPI, SSE, Jobs & Observability
// Optional SDK integrations live in dedicated subpaths: yaxa-svelte/auth, yaxa-svelte/db, yaxa-svelte/polar, yaxa-svelte/email, yaxa-svelte/storage

// Server Hooks & SEO Endpoints
export { createYaxaHook } from '../site/hook.js';
export type { YaxaHookOptions } from '../site/hook.js';
export { createRobotsHandler } from '../site/robots.js';
export type { RobotsOptions } from '../site/robots.js';
export { createSitemapHandler } from '../site/sitemap.js';
export type { SitemapRoute, SitemapOptions } from '../site/sitemap.js';
export { createSitemapXslHandler, generateSitemapXsl } from '../site/sitemap-xsl.js';
export { createOgImageHandler, generateOgSvg } from '../site/og.js';
export type { OgImageOptions } from '../site/og.js';
export { createManifestHandler } from '../site/manifest.js';
export { createLlmsTxtHandler, generateLlmsTxt } from '../site/llms.js';
export type { LlmsTxtOptions, LlmsSection, LlmsLink } from '../site/llms.js';
export { createSkillHandler, generateSkillMd } from '../site/skill.js';
export type { SkillOptions, SkillAction } from '../site/skill.js';

// Server DataTable & Cursor Pagination + Pure SaaS Domain Types
export {
	parseDataTableQuery,
	createDataTableResponse,
	parseCursorQuery,
	createCursorResponse
} from './db/pagination.js';
export type {
	DataTableQueryParams,
	DataTableQueryOptions,
	DataTableResponse,
	CursorQueryParams,
	CursorQueryOptions,
	CursorResponse
} from './db/pagination.js';
export type {
	DbDriver,
	SaasUser,
	OrgRole,
	SaasOrganization,
	SaasMember,
	SaasInvitation,
	SaasSubscription,
	SubscriptionStatus,
	PricingTier,
	PricingFeature
} from './db/types.js';

// Zero-Dependency Auth Route Protection Hook (for createYaxaAuth factory, import from 'yaxa-svelte/auth')
export { createYaxaAuthHook } from './auth/hook.js';
export type { YaxaAuthHookOptions } from './auth/hook.js';

// Endpoint Pipeline, Guards & RFC 7807 Validation (Milestone 1)
export {
	yaxaEndpoint,
	yaxaFormAction,
	createProblemDetails,
	problemResponse,
	isProblemDetails,
	requireAuth,
	requireRole,
	requireBearer,
	definePolicy,
	authorize,
	requireCan,
	createIdempotencyInterceptor,
	MemoryIdempotencyStore,
	createUpstashIdempotencyStore,
	createCloudflareKvIdempotencyStore,
	createHealthHandler,
	createCronHandler,
	defineCommand,
	rateLimit,
	MemoryRateLimitStore,
	createUpstashRateLimitStore,
	createCloudflareKvRateLimitStore,
	waitUntil,
	csrfGuard,
	composeGuards,
	validateData
} from './endpoint/index.js';
export type {
	YaxaEndpointConfig,
	YaxaEndpointContext,
	YaxaEndpointSchemaConfig,
	YaxaInterceptor,
	YaxaFormActionConfig,
	YaxaFormActionContext,
	Guard,
	GuardResult,
	ProblemDetails,
	CreateProblemOptions,
	RequireAuthOptions,
	RequireRoleOptions,
	RequireBearerOptions,
	PolicyRule,
	PolicyRules,
	YaxaPolicy,
	IdempotencyRecord,
	IdempotencyStore,
	UpstashIdempotencyStoreOptions,
	IdempotencyOptions,
	HealthCheckResult,
	HealthCheckFn,
	HealthHandlerOptions,
	CronTaskFn,
	CronHandlerOptions,
	YaxaCommandContext,
	YaxaCommandDefinition,
	RateLimitOptions,
	RateLimitResult,
	RateLimitStore,
	UpstashRateLimitStoreOptions,
	CloudflareKvNamespaceLike,
	CloudflareKvRateLimitStoreOptions,
	CsrfGuardOptions,
	AnyValidator,
	InferValidatorOutput,
	ValidationOutcome,
	ValidationSuccess,
	ValidationFailure
} from './endpoint/index.js';

// Auto-Generated OpenAPI 3.1 & Interactive Docs (Milestone 3)
export {
	generateOpenApiSpec,
	createApiDocsHandler,
	createApiRegistry,
	globalApiRegistry,
	convertToJsonSchema
} from './openapi/index.js';
export type {
	OpenApiSpec31,
	OpenApiOperation,
	OpenApiParameter,
	OpenApiRequestBody,
	OpenApiResponse,
	GenerateOpenApiOptions,
	ApiDocsOptions,
	ApiDocsTheme,
	EndpointLike,
	EndpointMap
} from './openapi/index.js';

// Embedded Background Workflows, Job Queue & Domain Events (Milestone 6)
export {
	enqueueJob,
	defineWorker,
	createJobRunner,
	eventBus,
	EventBus,
	parseJobDelay
} from './jobs/index.js';
export type {
	JobRecord,
	JobDelay,
	EnqueueJobOptions,
	WorkerContext,
	WorkerHandler,
	WorkerDefinition,
	JobRunnerOptions,
	JobBatchResult,
	JobRunner,
	EventHandler,
	EventSubscription,
	IEventBus
} from './jobs/index.js';

// Adapter-Agnostic Real-Time Abstractions & Server-Sent Events (Milestone 5)
export {
	yaxaSSE,
	formatSSEFrame,
	broadcast,
	createBroadcaster,
	createUpstashBroadcaster,
	globalBroadcaster,
	MemoryBroadcaster
} from './realtime/index.js';
export type {
	SSEMessage,
	SSEClientContext,
	YaxaSSEOptions,
	BroadcastMessage,
	BroadcastSubscriber,
	Broadcaster,
	UpstashBroadcasterOptions
} from './realtime/index.js';

// AI Streaming & Real-Time Reasoning Engine
export { createAiStreamHandler } from './ai/index.js';
export type {
	AiStreamChunk,
	AiStreamContext,
	AiStreamHandlerFn,
	CreateAiStreamHandlerOptions
} from './ai/index.js';

// Zero-Dependency Observability, W3C Distributed Tracing & Server-Timing (Milestone 4)
export {
	parseTraceparent,
	resolveTraceContext,
	randomHex,
	createServerTiming,
	createRequestLogger
} from './observability/index.js';
export type {
	LogLevel,
	LogEntry,
	YaxaLoggerOptions,
	YaxaLogger,
	TraceContext,
	TimingMetric,
	ServerTimingTracker
} from './observability/index.js';

// Zero-Dependency HTTP Security Headers, CORS & HMAC Webhook Verifier
export {
	buildSecurityHeaders,
	createSecurityHeadersHook,
	buildCorsHeaders,
	createCorsHook,
	computeHmacSha256Hex,
	verifyWebhookSignature,
	createWebhookHandler
} from './security/index.js';
export type {
	SecurityHeadersOptions,
	CorsOptions,
	VerifyWebhookSignatureOptions,
	CreateWebhookHandlerOptions
} from './security/index.js';
