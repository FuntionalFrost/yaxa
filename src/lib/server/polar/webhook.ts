import type { RequestEvent } from '@sveltejs/kit';
import { webhooks } from '@polar-sh/sdk/2026-10';
import { eq } from 'drizzle-orm';
import { getDb, schemaPg, schemaSqlite, type AnyDb } from '../db/index.js';

export interface PolarWebhookOptions {
	webhookSecret?: string;
	db?: AnyDb;
	driver?: 'neon' | 'turso' | 'sqlite' | 'd1';
	/** Optional Cloudflare D1 database binding (from `event.platform.env.DB`). */
	d1?: any;
	/** Optional environment lookup map (e.g. `event.platform.env` on Cloudflare Workers). */
	env?: Record<string, string | undefined>;
	onSubscriptionCreated?: (event: any) => Promise<void> | void;
	onSubscriptionUpdated?: (event: any) => Promise<void> | void;
	onSubscriptionCanceled?: (event: any) => Promise<void> | void;
	onOrderCreated?: (event: any) => Promise<void> | void;
}

/**
 * Creates a SvelteKit RequestHandler for /api/webhooks/polar.
 * Automatically verifies webhook payloads and syncs subscriptions to Drizzle DB.
 */
export function createPolarWebhookHandler(options: PolarWebhookOptions = {}) {
	const procEnv = typeof process !== 'undefined' ? process.env : undefined;
	const staticSecret =
		options.webhookSecret || options.env?.POLAR_WEBHOOK_SECRET || procEnv?.POLAR_WEBHOOK_SECRET;

	const driver =
		options.driver ||
		(options.d1 ? 'd1' : undefined) ||
		((options.env?.DATABASE_DRIVER || procEnv?.DATABASE_DRIVER) as
			'neon' | 'turso' | 'sqlite' | 'd1' | undefined) ||
		'neon';

	const db =
		options.db ||
		getDb({
			driver,
			d1: options.d1,
			env: options.env
		});

	return async (event: RequestEvent) => {
		const platformEnv = (event.platform as any)?.env as
			Record<string, string | undefined> | undefined;
		const secret = staticSecret || platformEnv?.POLAR_WEBHOOK_SECRET;
		if (event.request.method !== 'POST') {
			return new Response('Method Not Allowed', { status: 405 });
		}

		let rawBody: string;
		try {
			rawBody = await event.request.text();
		} catch {
			return new Response('Failed to read request body', { status: 400 });
		}

		let payload: any;
		// Cryptographically verify signature if secret provided
		if (secret) {
			try {
				const headersObj: Record<string, string> = {};
				event.request.headers.forEach((val, key) => {
					headersObj[key.toLowerCase()] = val;
				});

				if (headersObj['polar-signature'] && !headersObj['webhook-signature']) {
					headersObj['webhook-signature'] = headersObj['polar-signature'];
				}

				payload = await webhooks.validateEvent(rawBody, headersObj, secret);
			} catch {
				return new Response('Invalid or missing webhook signature', { status: 401 });
			}
		} else {
			try {
				payload = JSON.parse(rawBody);
			} catch {
				return new Response('Invalid JSON payload', { status: 400 });
			}
		}

		const eventType = payload.type;
		const data = payload.data;

		try {
			const isPg = driver === 'neon';
			const subTable = isPg ? schemaPg.subscription : schemaSqlite.subscription;

			switch (eventType) {
				case 'subscription.created': {
					const userId = data?.userId || data?.user_id || data?.customer_id;
					if (data && data.id && userId) {
						const periodEnd = data.currentPeriodEnd || data.current_period_end;
						await (db as any)
							.insert(subTable)
							.values({
								id: data.id,
								userId,
								polarId: data.id,
								status: data.status || 'active',
								priceId: data.priceId || data.price_id || null,
								productId: data.productId || data.product_id || null,
								tier: data.product?.name?.toLowerCase() || 'pro',
								interval: data.recurringInterval || data.recurring_interval || 'month',
								currentPeriodEnd: periodEnd ? new Date(periodEnd) : null,
								cancelAtPeriodEnd: data.cancelAtPeriodEnd ?? data.cancel_at_period_end ?? false,
								createdAt: new Date(),
								updatedAt: new Date()
							})
							.onConflictDoUpdate?.({
								target: (subTable as any).id,
								set: {
									status: data.status || 'active',
									updatedAt: new Date()
								}
							});
					}
					if (options.onSubscriptionCreated) await options.onSubscriptionCreated(payload);
					break;
				}

				case 'subscription.updated': {
					if (data && data.id) {
						const periodEnd = data.currentPeriodEnd || data.current_period_end;
						await (db as any)
							.update(subTable)
							.set({
								status: data.status,
								currentPeriodEnd: periodEnd ? new Date(periodEnd) : null,
								cancelAtPeriodEnd: data.cancelAtPeriodEnd ?? data.cancel_at_period_end ?? false,
								updatedAt: new Date()
							})
							.where(eq((subTable as any).polarId, data.id));
					}
					if (options.onSubscriptionUpdated) await options.onSubscriptionUpdated(payload);
					break;
				}

				case 'subscription.canceled':
				case 'subscription.revoked': {
					if (data && data.id) {
						await (db as any)
							.update(subTable)
							.set({
								status: 'canceled',
								updatedAt: new Date()
							})
							.where(eq((subTable as any).polarId, data.id));
					}
					if (options.onSubscriptionCanceled) await options.onSubscriptionCanceled(payload);
					break;
				}

				case 'order.created': {
					if (options.onOrderCreated) await options.onOrderCreated(payload);
					break;
				}
			}

			return Response.json({ received: true });
		} catch (err: any) {
			console.error('[Polar Webhook Error]', err);
			return new Response('Internal Server Error', { status: 500 });
		}
	};
}
