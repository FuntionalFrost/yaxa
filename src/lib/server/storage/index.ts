import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { RequestEvent } from '@sveltejs/kit';

export interface S3StorageConfig {
	bucket?: string;
	region?: string;
	endpoint?: string;
	accessKeyId?: string;
	secretAccessKey?: string;
	publicUrl?: string;
	forcePathStyle?: boolean;
	/** Optional environment lookup map (e.g. `event.platform.env` on Cloudflare Workers). */
	env?: Record<string, string | undefined>;
}

function lookupStorageEnv(
	env: Record<string, string | undefined> | undefined,
	key: string
): string | undefined {
	return env?.[key] ?? (typeof process !== 'undefined' ? process.env[key] : undefined);
}

let cachedS3Client: S3Client | null = null;

export function getS3Client(config: S3StorageConfig = {}): S3Client {
	if (cachedS3Client && !config.accessKeyId && !config.env) {
		return cachedS3Client;
	}

	const region =
		config.region ||
		lookupStorageEnv(config.env, 'S3_REGION') ||
		lookupStorageEnv(config.env, 'AWS_REGION') ||
		'auto';

	const endpoint = config.endpoint || lookupStorageEnv(config.env, 'S3_ENDPOINT');

	const accessKeyId =
		config.accessKeyId ||
		lookupStorageEnv(config.env, 'S3_ACCESS_KEY_ID') ||
		lookupStorageEnv(config.env, 'AWS_ACCESS_KEY_ID') ||
		'';

	const secretAccessKey =
		config.secretAccessKey ||
		lookupStorageEnv(config.env, 'S3_SECRET_ACCESS_KEY') ||
		lookupStorageEnv(config.env, 'AWS_SECRET_ACCESS_KEY') ||
		'';

	const client = new S3Client({
		region,
		endpoint: endpoint || undefined,
		credentials:
			accessKeyId && secretAccessKey
				? {
						accessKeyId,
						secretAccessKey
					}
				: undefined,
		forcePathStyle: config.forcePathStyle ?? false
	});

	if (!config.accessKeyId && !config.env) cachedS3Client = client;
	return client;
}

export interface PresignedUploadOptions {
	filename: string;
	contentType?: string;
	folder?: string;
	expiresIn?: number;
	config?: S3StorageConfig;
}

export interface PresignedUploadResult {
	uploadUrl: string;
	publicUrl: string;
	key: string;
}

/**
 * Generates a presigned PUT URL for direct client-to-storage uploads (AWS S3, Cloudflare R2, MinIO).
 */
export async function createPresignedUploadUrl(
	options: PresignedUploadOptions
): Promise<PresignedUploadResult> {
	const bucket =
		options.config?.bucket ||
		lookupStorageEnv(options.config?.env, 'S3_BUCKET') ||
		lookupStorageEnv(options.config?.env, 'R2_BUCKET') ||
		'yaxa-uploads';

	const publicBaseUrl =
		options.config?.publicUrl ||
		lookupStorageEnv(options.config?.env, 'S3_PUBLIC_URL') ||
		lookupStorageEnv(options.config?.env, 'R2_PUBLIC_URL');

	const folder = options.folder ? `${options.folder.replace(/^\/+|\/+$/g, '')}/` : '';
	const cleanName = options.filename.replace(/[^a-zA-Z0-9.-]/g, '_');
	const key = `${folder}${Date.now()}-${cleanName}`;

	const s3 = getS3Client(options.config);

	const command = new PutObjectCommand({
		Bucket: bucket,
		Key: key,
		ContentType: options.contentType || 'application/octet-stream'
	});

	const uploadUrl = await getSignedUrl(s3, command, {
		expiresIn: options.expiresIn || 600 // 10 minutes default
	});

	const publicUrl = publicBaseUrl
		? `${publicBaseUrl.replace(/\/+$/, '')}/${key}`
		: uploadUrl.split('?')[0];

	return {
		uploadUrl,
		publicUrl,
		key
	};
}

export interface S3UploadHandlerOptions {
	config?: S3StorageConfig;
	folder?: string;
	maxFileSize?: number;
	allowedTypes?: string[];
	requireAuth?: (event: RequestEvent) => Promise<boolean> | boolean;
}

/**
 * Turnkey SvelteKit API RequestHandler to generate presigned upload URLs for `useUpload()`.
 *
 * Example:
 * ```ts
 * // src/routes/api/upload/+server.ts
 * import { createS3UploadHandler } from 'yaxa-svelte/server';
 * export const POST = createS3UploadHandler();
 * ```
 */
export function createS3UploadHandler(options: S3UploadHandlerOptions = {}) {
	return async (event: RequestEvent): Promise<Response> => {
		if (options.requireAuth) {
			const isAuthed = await options.requireAuth(event);
			if (!isAuthed) {
				return new Response(JSON.stringify({ error: 'Unauthorized' }), {
					status: 401,
					headers: { 'Content-Type': 'application/json' }
				});
			}
		}

		try {
			const body = await event.request.json();
			const { filename, contentType, size } = body;

			if (!filename) {
				return new Response(JSON.stringify({ error: 'Filename is required' }), {
					status: 400,
					headers: { 'Content-Type': 'application/json' }
				});
			}

			if (options.maxFileSize && size && size > options.maxFileSize) {
				return new Response(
					JSON.stringify({
						error: `File size exceeds maximum allowed of ${options.maxFileSize} bytes`
					}),
					{ status: 400, headers: { 'Content-Type': 'application/json' } }
				);
			}

			if (options.allowedTypes && contentType) {
				const isAllowed = options.allowedTypes.some((type) => {
					if (type.endsWith('/*')) {
						return contentType.startsWith(type.replace('/*', ''));
					}
					return contentType === type;
				});

				if (!isAllowed) {
					return new Response(JSON.stringify({ error: `File type '${contentType}' not allowed` }), {
						status: 400,
						headers: { 'Content-Type': 'application/json' }
					});
				}
			}

			const platformEnv = (event.platform as any)?.env as
				Record<string, string | undefined> | undefined;
			const resolvedConfig = options.config
				? { env: platformEnv, ...options.config }
				: platformEnv
					? { env: platformEnv }
					: undefined;

			const result = await createPresignedUploadUrl({
				filename,
				contentType,
				folder: options.folder,
				config: resolvedConfig
			});

			return new Response(JSON.stringify(result), {
				status: 200,
				headers: { 'Content-Type': 'application/json' }
			});
		} catch (err: unknown) {
			const message = err instanceof Error ? err.message : 'Upload generation failed';
			return new Response(JSON.stringify({ error: message }), {
				status: 500,
				headers: { 'Content-Type': 'application/json' }
			});
		}
	};
}
