import { MemoryBroadcaster } from './broadcaster.js';
import type { Broadcaster, BroadcastMessage, BroadcastSubscriber } from './types.js';

export interface UpstashBroadcasterOptions {
	/** Upstash Redis REST URL (defaults to `UPSTASH_REDIS_REST_URL`). */
	url?: string;
	/** Upstash Redis REST Bearer token (defaults to `UPSTASH_REDIS_REST_TOKEN`). */
	token?: string;
	/** Optional channel prefix (default: `'yaxa:sse:'`). */
	prefix?: string;
	/** Optional custom `fetch` implementation (e.g. SvelteKit `event.fetch` or test mock). */
	fetch?: typeof globalThis.fetch;
}

/**
 * Zero-dependency distributed `Broadcaster` backed by Upstash Redis REST Pub/Sub (`/publish` + `/subscribe` SSE).
 * Shares one upstream subscription per active channel per instance and cleans up automatically when all
 * local subscribers disconnect.
 */
export function createUpstashBroadcaster(options: UpstashBroadcasterOptions = {}): Broadcaster {
	const prefix = options.prefix ?? 'yaxa:sse:';
	const fetchImpl = options.fetch ?? globalThis.fetch;
	const local = new MemoryBroadcaster();
	const activeStreams = new Map<string, AbortController>();

	const resolveCredentials = () => {
		const url =
			options.url ||
			(typeof process !== 'undefined' ? process.env.UPSTASH_REDIS_REST_URL : undefined);
		const token =
			options.token ||
			(typeof process !== 'undefined' ? process.env.UPSTASH_REDIS_REST_TOKEN : undefined);
		if (!url || !token) {
			throw new Error(
				'[yaxa-svelte/server] createUpstashBroadcaster requires `url` and `token` (or UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN).'
			);
		}
		return { baseUrl: url.replace(/\/$/, ''), token };
	};

	const dispatchLocally = (msg: BroadcastMessage<any>) => {
		local.publish(msg.channel, msg.event, msg.payload, msg.id);
	};

	const ensureUpstreamSubscription = (channel: string) => {
		if (activeStreams.has(channel)) return;

		const { baseUrl, token } = resolveCredentials();
		const controller = new AbortController();
		activeStreams.set(channel, controller);
		const namespacedChannel = `${prefix}${channel}`;

		void (async () => {
			try {
				const res = await fetchImpl(
					`${baseUrl}/subscribe/${encodeURIComponent(namespacedChannel)}`,
					{
						method: 'POST',
						headers: {
							Authorization: `Bearer ${token}`,
							Accept: 'text/event-stream'
						},
						signal: controller.signal
					}
				);

				if (!res.ok || !res.body) return;

				const reader = res.body.getReader();
				const decoder = new TextDecoder();
				let buffer = '';

				while (!controller.signal.aborted) {
					const { value, done } = await reader.read();
					if (done) break;
					buffer += decoder.decode(value, { stream: true });

					const frames = buffer.split('\n\n');
					buffer = frames.pop() ?? '';

					for (const frame of frames) {
						for (const line of frame.split('\n')) {
							if (!line.startsWith('data:')) continue;
							const data = line.slice(5).trim();
							// Upstash SSE format: "message,<channel>,<json>" (or raw JSON)
							const rawJson = data.startsWith('message,')
								? data.slice(data.indexOf(',', 8) + 1)
								: data.startsWith('{')
									? data
									: null;
							if (!rawJson) continue;
							try {
								const parsed = JSON.parse(rawJson) as BroadcastMessage<any>;
								if (parsed && typeof parsed.event === 'string') {
									dispatchLocally({ ...parsed, channel });
								}
							} catch {
								// Ignore non-JSON control frames
							}
						}
					}
				}
			} catch (err: any) {
				if (err?.name !== 'AbortError') {
					console.error(`[yaxa-svelte/server] Upstash SSE subscribe error on '${channel}':`, err);
				}
			}
		})();
	};

	const stopUpstreamIfIdle = (channel: string) => {
		if ((local.subscriberCount?.(channel) ?? 0) === 0) {
			const controller = activeStreams.get(channel);
			if (controller) {
				controller.abort();
				activeStreams.delete(channel);
			}
		}
	};

	return {
		async publish<T = unknown>(channel: string, event: string, payload: T, id?: string) {
			const { baseUrl, token } = resolveCredentials();
			const namespacedChannel = `${prefix}${channel}`;
			const message: BroadcastMessage<T> = { channel, event, payload, id };

			const res = await fetchImpl(`${baseUrl}/publish/${encodeURIComponent(namespacedChannel)}`, {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${token}`,
					'Content-Type': 'application/json'
				},
				body: JSON.stringify(message)
			});

			if (!res.ok) {
				throw new Error(`[yaxa-svelte/server] Upstash Redis publish error: HTTP ${res.status}`);
			}
		},

		subscribe<T = unknown>(channel: string, subscriber: BroadcastSubscriber<T>): () => void {
			const unsub = local.subscribe(channel, subscriber);
			ensureUpstreamSubscription(channel);
			return () => {
				unsub();
				stopUpstreamIfIdle(channel);
			};
		},

		unsubscribe<T = unknown>(channel: string, subscriber: BroadcastSubscriber<T>): void {
			local.unsubscribe(channel, subscriber);
			stopUpstreamIfIdle(channel);
		},

		subscriberCount(channel: string): number {
			return local.subscriberCount(channel);
		},

		clear(): void {
			for (const controller of activeStreams.values()) {
				controller.abort();
			}
			activeStreams.clear();
			local.clear();
		}
	};
}
