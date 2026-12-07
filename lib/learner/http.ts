import type { IncomingMessage, ServerResponse } from 'node:http';
import { z } from 'zod';
import { learnerDatabase } from './database';
import { learnerSource } from './source';
import { learnerTranslation } from './translation';
import { learnerRoutes } from '../contracts/api/routes';
import { handlers } from '../api/handlers';
// Word meanings arrive with the activity, so per-entry reads are not exposed.
const allowed = new Set(['songs']);
export async function learnerHttp(req: IncomingMessage, res: ServerResponse) {
	res.setHeader('Cache-Control', 'no-store');
	res.setHeader('X-Content-Type-Options', 'nosniff');
	res.setHeader('Content-Type', 'application/json; charset=utf-8');
	const send = (status: number, value: unknown) => {
		res.statusCode = status;
		res.end(JSON.stringify(value));
	};
	try {
		const url = new URL(req.url ?? '/', 'http://localhost');
		const resource = url.searchParams.get('resource');
		if (req.method === 'POST' && resource === 'translation') {
			// Reject browser cross-site requests. This is CSRF defense, not authentication
			// or a spending cap; the shared database budget protects all callers.
			if (req.headers['sec-fetch-site'] === 'cross-site') return send(403, { error: 'FORBIDDEN' });
			if (!String(req.headers['content-type']).startsWith('application/json'))
				return send(415, { error: 'JSON_REQUIRED' });
			if ([...url.searchParams.keys()].some((k) => k !== 'resource'))
				return send(400, { error: 'INVALID_REQUEST' });
			// Vercel provides a parsed body; the local Node middleware exposes a stream.
			const parsedBody = (req as IncomingMessage & { body?: unknown }).body;
			let body = parsedBody === undefined ? '' : JSON.stringify(parsedBody);
			if (parsedBody === undefined) {
				for await (const chunk of req) {
					body += chunk.toString();
					if (Buffer.byteLength(body) > 1024) return send(413, { error: 'REQUEST_TOO_LARGE' });
				}
			}
			if (Buffer.byteLength(body) > 1024) return send(413, { error: 'REQUEST_TOO_LARGE' });
			return send(200, await learnerTranslation(JSON.parse(body)));
		}
		if (req.method !== 'GET') return send(405, { error: 'METHOD_NOT_ALLOWED' });
		const db = learnerDatabase();
		if (resource === 'activity') {
			if ([...url.searchParams.keys()].some((k) => !['resource', 'id'].includes(k)))
				return send(400, { error: 'INVALID_REQUEST' });
			const id = z.string().uuid().parse(url.searchParams.get('id'));
			return send(200, await learnerSource(db, id));
		}
		if (!resource || !allowed.has(resource)) return send(404, { error: 'NOT_FOUND' });
		const name = resource as 'songs';
		const route = learnerRoutes[name];
		const query: Record<string, string> = {};
		for (const [k, v] of url.searchParams) {
			if (k === 'resource' || k === 'id') continue;
			if (Object.hasOwn(query, k)) throw Error('INVALID_REQUEST');
			query[k] = v;
		}
		const params = route.params.parse(name === 'songs' ? {} : { id: url.searchParams.get('id') });
		const parsed = route.query.parse(query);
		const action = handlers(db, false)[name] as (p: unknown, q: unknown) => Promise<unknown>;
		return send(200, route.response.parse(await action(params, parsed)));
	} catch (error) {
		if (error instanceof SyntaxError || (error instanceof Error && error.name === 'ZodError'))
			return send(400, { error: 'INVALID_REQUEST' });
		const code = error instanceof Error ? error.message : '';
		const messages: Record<string, number> = {
			MONTHLY_BUDGET_EXHAUSTED: 429,
			TRANSLATION_DISABLED: 503,
			TRANSLATION_NOT_CONFIGURED: 503,
			LEARNER_DATABASE_NOT_CONFIGURED: 503,
			SOURCE_CHANGED: 409,
			SONG_NOT_AVAILABLE: 404,
			LYRIC_SOURCE_UNAVAILABLE: 503,
			SOURCE_TOO_LARGE: 422,
			TRANSLATION_TOO_LARGE: 422,
		};
		if (messages[code]) return send(messages[code], { error: code });
		// No raw provider/database error can disclose credentials or source text.
		return send(503, { error: 'LEARNER_REQUEST_FAILED' });
	}
}
