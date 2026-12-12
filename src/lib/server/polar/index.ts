import { createPolar, type Polar } from '@polar-sh/sdk/2026-10';

export interface PolarConfig {
	accessToken?: string;
	server?: 'sandbox' | 'production';
	environment?: 'sandbox' | 'production';
	/** Optional environment lookup map (e.g. `event.platform.env` on Cloudflare Workers). */
	env?: Record<string, string | undefined>;
}

function lookupPolarEnv(
	env: Record<string, string | undefined> | undefined,
	key: string
): string | undefined {
	return env?.[key] ?? (typeof process !== 'undefined' ? process.env[key] : undefined);
}

/**
 * Creates and initializes a Polar SDK client instance.
 */
export function getPolarClient(config: PolarConfig = {}): Polar {
	const accessToken = config.accessToken || lookupPolarEnv(config.env, 'POLAR_ACCESS_TOKEN') || '';

	const environment =
		config.environment ||
		config.server ||
		((lookupPolarEnv(config.env, 'POLAR_ENVIRONMENT') === 'production'
			? 'production'
			: 'sandbox') as 'sandbox' | 'production');

	return createPolar({
		accessToken,
		environment
	});
}

export interface CreateCheckoutOptions {
	productId: string;
	customerEmail?: string;
	successUrl?: string;
	metadata?: Record<string, string>;
	polar?: Polar;
	/** Optional environment lookup map (e.g. `event.platform.env` on Cloudflare Workers). */
	env?: Record<string, string | undefined>;
}

/**
 * Creates a Polar hosted checkout session for a product/subscription.
 */
export async function createPolarCheckout(
	options: CreateCheckoutOptions
): Promise<{ url: string; id: string }> {
	const polar = options.polar || getPolarClient({ env: options.env });

	const successUrl =
		options.successUrl ||
		`${lookupPolarEnv(options.env, 'PUBLIC_APP_URL') || 'http://localhost:5173'}/dashboard?checkout=success`;

	const result = await polar.checkouts.create({
		products: [options.productId],
		customer_email: options.customerEmail,
		success_url: successUrl,
		metadata: options.metadata
	});

	return {
		url: result.url,
		id: result.id
	};
}

/**
 * Generates a Polar Customer Portal link for managing billing and subscriptions.
 */
export async function createPolarCustomerPortalSession(
	customerId: string,
	polar?: Polar
): Promise<{ url: string }> {
	const client = polar || getPolarClient();
	const session = await client.customerSessions.create({
		customer_id: customerId
	});

	return {
		url: (session as any).customer_portal_url || (session as any).customerPortalUrl || ''
	};
}

export { createPolarWebhookHandler } from './webhook.js';
export type { PolarWebhookOptions } from './webhook.js';
