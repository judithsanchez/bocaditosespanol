import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { createDictionaryClient } from '../database/client';
import { learnerRoutes, adminRoutes } from '../contracts/api/routes';
import { apiErrorSchema, type ApiError } from '../contracts/api/error';
import type { ReadRoute } from '../contracts/api/route';
import { ReadApiError, validationIssues } from './errors';
import { handlers } from './handlers';
import { openApi } from './openapi';

/** Separate loopback listeners. Admin access is a local developer capability, not authentication. */
export async function startReadApi(root: string, admin = false) {
	const port = admin ? 4328 : 4327,
		origin = `http://127.0.0.1:${port}`;
	const db = createDictionaryClient(root, { readOnly: true });
	const routes: Record<string, ReadRoute> = admin ? adminRoutes : learnerRoutes;
	const actions = handlers(db, admin) as unknown as Record<
		string,
		(p: unknown, q: unknown) => Promise<unknown>
	>;
	const docs = openApi(routes, admin, origin);
	const compiled = Object.entries(routes).map(([name, r]) => ({
		name,
		r,
		pattern: new RegExp('^' + r.path.replace('{id}', '([^/]+)') + '$'),
	}));
	const allowedOrigins = new Set([origin, 'http://127.0.0.1:4326', 'http://localhost:4326']);
	let active = 0,
		requests = 0,
		windowStart = Date.now();
	const server = createServer({ maxHeaderSize: 8192 }, async (req, res) => {
		const requestId = randomUUID(),
			started = Date.now();
		let routeName = 'unmatched';
		res.setHeader('X-Request-Id', requestId);
		res.setHeader('Cache-Control', 'no-store');
		res.setHeader('X-Content-Type-Options', 'nosniff');
		res.setHeader('Vary', 'Origin');
		const send = (status: number, data: unknown) => {
			if (res.headersSent || res.destroyed) return;
			res.statusCode = status;
			res.setHeader('Content-Type', 'application/json; charset=utf-8');
			const body = JSON.stringify(data);
			res.setHeader('Content-Length', Buffer.byteLength(body));
			res.end(req.method === 'HEAD' ? undefined : body);
		};
		const deadline = setTimeout(() => {
			if (!res.headersSent && !res.destroyed) {
				res.setHeader('Retry-After', '3');
				send(503, {
					error: {
						code: 'DATABASE_UNAVAILABLE',
						message: 'Read deadline exceeded. Please retry shortly.',
						requestId,
					},
				});
			}
		}, 10000);
		deadline.unref();
		let counted = false;
		try {
			if (req.headers.host !== `127.0.0.1:${port}`)
				throw new ReadApiError(403, 'FORBIDDEN', 'Untrusted local host.');
			const requestOrigin = req.headers.origin;
			if (requestOrigin && !allowedOrigins.has(requestOrigin))
				throw new ReadApiError(403, 'FORBIDDEN', 'Untrusted browser origin.');
			if (!requestOrigin && req.headers['sec-fetch-site'] === 'cross-site')
				throw new ReadApiError(403, 'FORBIDDEN', 'Cross-site request is not permitted.');
			if (requestOrigin) {
				res.setHeader('Access-Control-Allow-Origin', requestOrigin);
				res.setHeader('Access-Control-Expose-Headers', 'X-Request-Id, Retry-After');
			}
			if (req.method === 'OPTIONS') {
				if (
					!requestOrigin ||
					!['GET', 'HEAD'].includes(String(req.headers['access-control-request-method'] ?? ''))
				)
					throw new ReadApiError(405, 'METHOD_NOT_ALLOWED', 'Only read requests are available.');
				const headers = String(req.headers['access-control-request-headers'] ?? '')
					.toLowerCase()
					.split(',')
					.map((s) => s.trim())
					.filter(Boolean);
				if (headers.some((h) => h !== 'accept'))
					throw new ReadApiError(403, 'FORBIDDEN', 'Unsupported request headers.');
				res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD');
				res.setHeader('Access-Control-Allow-Headers', 'Accept');
				res.writeHead(204).end();
				return;
			}
			if (!['GET', 'HEAD'].includes(req.method ?? '')) {
				res.setHeader('Allow', 'GET, HEAD, OPTIONS');
				throw new ReadApiError(405, 'METHOD_NOT_ALLOWED', 'Only read requests are available.');
			}
			if (
				req.headers['transfer-encoding'] ||
				(req.headers['content-length'] && req.headers['content-length'] !== '0')
			)
				throw new ReadApiError(400, 'BAD_REQUEST', 'Read requests cannot include a body.');
			if (!req.url || req.url.length > 4096 || !req.url.startsWith('/') || req.url.startsWith('//'))
				throw new ReadApiError(400, 'BAD_REQUEST', 'Invalid request URL.');
			const url = new URL(req.url, origin);
			if (Date.now() - windowStart > 60000) {
				requests = 0;
				windowStart = Date.now();
			}
			if (++requests > 1200 || active >= 8) {
				res.setHeader('Retry-After', '2');
				throw new ReadApiError(429, 'TOO_MANY_REQUESTS', 'Please retry shortly.');
			}
			active++;
			counted = true;
			const docsPath = admin ? '/api/v1/admin/openapi.json' : '/api/v1/openapi.json';
			if (url.pathname === docsPath) {
				routeName = 'openapi';
				if (url.search)
					throw new ReadApiError(400, 'BAD_REQUEST', 'No query parameters supported.');
				send(200, docs);
				return;
			}
			const match = compiled
				.map((c) => ({ ...c, match: c.pattern.exec(url.pathname) }))
				.find((c) => c.match);
			if (!match) throw new ReadApiError(404, 'NOT_FOUND', 'Route not found.');
			routeName = match.name;
			const query: Record<string, string> = {};
			for (const [key, value] of url.searchParams) {
				if (Object.hasOwn(query, key))
					throw new ReadApiError(400, 'BAD_REQUEST', 'Duplicate query parameter.');
				Object.defineProperty(query, key, { value, enumerable: true });
			}
			let p: unknown, q: unknown;
			try {
				p = match.r.params.parse(
					match.match![1] ? { id: decodeURIComponent(match.match![1]) } : {},
				);
				q = match.r.query.parse(query);
			} catch (error) {
				throw new ReadApiError(
					400,
					'BAD_REQUEST',
					'Invalid path or query parameters. Check the API contract.',
					validationIssues(error),
				);
			}
			const value = await actions[match.name](p, q);
			// Output failures are server errors, never mislabeled as client validation errors.
			send(200, match.r.response.parse(value));
		} catch (error) {
			const err =
				error instanceof ReadApiError
					? error
					: databaseUnavailable(error)
						? new ReadApiError(
								503,
								'DATABASE_UNAVAILABLE',
								'Database unavailable. Please retry shortly.',
							)
						: new ReadApiError(500, 'INTERNAL_ERROR', 'Unable to read validated data.');
			if (!res.headersSent && (err.retryAfterSeconds || err.status === 503))
				res.setHeader('Retry-After', String(err.retryAfterSeconds ?? 3));
			const body: ApiError = {
				error: {
					code: err.code,
					message: err.message,
					requestId,
					...(err.issues ? { issues: err.issues } : {}),
				},
			};
			if (!res.headersSent && !res.destroyed) send(err.status, apiErrorSchema.parse(body));
		} finally {
			clearTimeout(deadline);
			if (counted) active--;
			// Never log queries, headers, lyrics, translations, DB errors or provider payloads.
			console.info(
				JSON.stringify({
					event: 'read',
					requestId,
					route: routeName,
					status: res.statusCode,
					durationMs: Date.now() - started,
				}),
			);
		}
	});
	server.requestTimeout = 10000;
	server.headersTimeout = 5000;
	server.keepAliveTimeout = 5000;
	server.maxRequestsPerSocket = 100;
	server.on('clientError', (_error, socket) =>
		socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'),
	);
	await new Promise<void>((resolve, reject) => {
		server.once('error', reject);
		server.listen(port, '127.0.0.1', resolve);
	}).catch(async (e) => {
		await db.$disconnect();
		throw e;
	});
	console.info(
		JSON.stringify({ event: 'listening', audience: admin ? 'ADMIN' : 'LEARNER', origin }),
	);
	let closing = false;
	const close = async () => {
		if (closing) return;
		closing = true;
		const deadline = setTimeout(() => server.closeAllConnections(), 10000);
		deadline.unref();
		await new Promise<void>((resolve) => server.close(() => resolve()));
		clearTimeout(deadline);
		await db.$disconnect();
	};
	process.once('SIGTERM', () => void close());
	process.once('SIGINT', () => void close());
	return { close };
}
function databaseUnavailable(error: unknown): boolean {
	if (!error || typeof error !== 'object') return false;
	const e = error as {
		code?: string;
		name?: string;
		cause?: unknown;
		meta?: unknown;
		originalCode?: string;
	};
	return (
		[
			'P1001',
			'P1002',
			'P1008',
			'P1017',
			'P2024',
			'P2028',
			'ECONNREFUSED',
			'ENOENT',
			'ETIMEDOUT',
			'57P01',
			'57014',
		].includes(e.code ?? e.originalCode ?? '') ||
		e.name === 'PrismaClientInitializationError' ||
		(e.cause !== undefined && databaseUnavailable(e.cause)) ||
		(e.meta !== undefined && databaseUnavailable(e.meta))
	);
}
