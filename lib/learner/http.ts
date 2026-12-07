import type { IncomingMessage, ServerResponse } from 'node:http';
import { z } from 'zod';
import { learnerDatabase } from './database';
import { learnerSource } from './source';
import type { PrismaClient } from '../generated/prisma/client';
import type { LearnerActivity } from '../contracts/api/learner-activity';
import { learnerRoutes } from '../contracts/api/routes';
import { handlers } from '../api/handlers';
// Word meanings arrive with the activity, so per-entry reads are not exposed.
const allowed = new Set(['songs']);
/** `build` is for local preview only: it assembles a song from local admin data instead of
 * reading the published copy, so no sync is needed. Hosted requests never pass it. */
export async function learnerHttp(
	req: IncomingMessage,
	res: ServerResponse,
	build?: (db: PrismaClient, songId: string) => Promise<LearnerActivity | null>,
) {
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
		if (req.method !== 'GET') return send(405, { error: 'METHOD_NOT_ALLOWED' });
		const db = learnerDatabase();
		if (resource === 'activity') {
			if ([...url.searchParams.keys()].some((k) => !['resource', 'id'].includes(k)))
				return send(400, { error: 'INVALID_REQUEST' });
			const id = z.string().uuid().parse(url.searchParams.get('id'));
			if (!build) return send(200, await learnerSource(db, id));
			const activity = await build(db, id);
			if (!activity) throw Error('SONG_NOT_AVAILABLE');
			return send(200, activity);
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
			LEARNER_DATABASE_NOT_CONFIGURED: 503,
			SONG_NOT_AVAILABLE: 404,
		};
		if (messages[code]) return send(messages[code], { error: code });
		// No raw database error can disclose credentials or song text.
		return send(503, { error: 'LEARNER_REQUEST_FAILED' });
	}
}
