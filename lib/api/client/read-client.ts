import { learnerRoutes, adminRoutes } from '../../contracts/api/routes';
import type { Input, Output, ReadRoute } from '../../contracts/api/route';
import { apiErrorSchema, type ApiError } from '../../contracts/api/error';
export class ApiRequestError extends Error {
	constructor(
		readonly status: number,
		readonly detail: ApiError['error'],
		readonly retryAfterSeconds: number | null = null,
	) {
		super(detail.message);
		this.name = 'ApiRequestError';
	}
}
export interface ReadOptions {
	signal?: AbortSignal;
	timeoutMs?: number;
}
function createClient<R extends Record<string, ReadRoute>>(routes: R, baseUrl: string) {
	const base = new URL(baseUrl);
	if (
		!['http:', 'https:'].includes(base.protocol) ||
		base.username ||
		base.password ||
		base.search ||
		base.hash
	)
		throw Error('Use an HTTP API origin without credentials.');
	return {
		async read<K extends keyof R>(
			name: K,
			params: Input<R[K]['params']>,
			query: Input<R[K]['query']>,
			options: ReadOptions = {},
		): Promise<Output<R[K]['response']>> {
			const r = routes[name];
			const p = r.params.parse(params) as Record<string, string>;
			const q = r.query.parse(query) as Record<string, unknown>;
			const url = new URL(r.path.replace('{id}', encodeURIComponent(p.id ?? '')), base);
			for (const [key, value] of Object.entries(q))
				if (value !== undefined) url.searchParams.set(key, String(value));
			const timeout = options.timeoutMs ?? 15000;
			if (!Number.isFinite(timeout) || timeout <= 0) throw Error('timeoutMs must be positive.');
			const controller = new AbortController(),
				abort = () => controller.abort(options.signal?.reason);
			options.signal?.addEventListener('abort', abort, { once: true });
			if (options.signal?.aborted) abort();
			const timer = setTimeout(
				() => controller.abort(new Error('Read request timed out')),
				timeout,
			);
			try {
				const init = {
					method: 'GET',
					headers: { Accept: 'application/json' },
					credentials: 'omit' as const,
					cache: 'no-store' as const,
					signal: controller.signal,
					redirect: 'error' as const,
				};
				const response = await fetch(url, init);
				const body: unknown = await response.json();
				if (!response.ok) {
					const result = apiErrorSchema.safeParse(body);
					if (result.success) {
						const retry = Number(response.headers.get('retry-after'));
						throw new ApiRequestError(
							response.status,
							result.data.error,
							Number.isFinite(retry) && retry > 0 ? retry : null,
						);
					}
					throw Error(`Unexpected API error (${response.status})`);
				}
				return r.response.parse(body) as Output<R[K]['response']>;
			} finally {
				clearTimeout(timer);
				options.signal?.removeEventListener('abort', abort);
			}
		},
	};
}
/** Learner client cannot name admin operations. Neither client imports Prisma or server modules. */
export function createLearnerReadClient(baseUrl = 'http://127.0.0.1:4327') {
	return createClient(learnerRoutes, baseUrl);
}
/** Explicit local-admin capability. Do not instantiate in a learner deployment. */
export function createAdminReadClient(baseUrl = 'http://127.0.0.1:4328') {
	return createClient(adminRoutes, baseUrl);
}
