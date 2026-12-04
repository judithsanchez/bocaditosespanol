import {randomUUID} from 'node:crypto';
import {mkdir, appendFile, readFile} from 'node:fs/promises';
import {resolve, join} from 'node:path';
import {z} from 'zod';

const integer = z.number().int().nonnegative().safe();
const modelId = z.string().regex(/^claude-[a-z0-9.-]{1,80}$/);
const operation = z.enum(['catalogue', 'dictionary', 'lesson', 'diagnostic']);
const timestamp = z.string().datetime();
export const usageSchema = z.object({
	input: integer, output: integer, cacheRead: integer, cacheWrite: integer,
	cacheWrite5m: integer.nullable(), cacheWrite1h: integer.nullable(),
	serverToolRequests: integer, tier: z.enum(['standard', 'priority', 'batch']).nullable(),
	speed: z.enum(['standard', 'fast']).nullable(), geography: z.enum(['global', 'us', 'other']).nullable(),
}).strict();
export type TokenUsage = z.infer<typeof usageSchema>;
export const requestMetaSchema = z.object({
	runId: z.string().uuid(), operation, attempt: z.number().int().positive().safe(),
	items: integer, promptVersion: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/),
}).strict();
export type RequestMeta = z.infer<typeof requestMetaSchema>;
const eventBase = {eventId: z.string().uuid(), at: timestamp};
export const usageEventSchema = z.discriminatedUnion('type', [
	z.object({...eventBase, type: z.literal('started'), attemptId: z.string().uuid(),
		...requestMetaSchema.shape, model: modelId, maxOutputTokens: integer}).strict(),
	z.object({...eventBase, type: z.literal('finished'), attemptId: z.string().uuid(),
		outcome: z.enum(['response', 'error', 'cancelled']), model: modelId,
		durationMs: integer, status: z.number().int().min(100).max(599).nullable(),
		usage: usageSchema.nullable(), estimatedUsd: z.number().finite().nonnegative().nullable(),
		priceVersion: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable()}).strict(),
	z.object({...eventBase, type: z.literal('validation'), attemptId: z.string().uuid(), accepted: z.boolean()}).strict(),
	z.object({...eventBase, type: z.literal('reuse'), runId: z.string().uuid(), operation, items: integer}).strict(),
	z.object({...eventBase, type: z.literal('balance'), amountUsd: z.number().finite().nonnegative(),
		source: z.literal('user_reported')}).strict(),
]);
export type UsageEvent = z.infer<typeof usageEventSchema>;

export function checked<T extends z.ZodTypeAny>(schema: T, value: unknown): z.infer<T> {
	const parsed = schema.safeParse(value);
	if (!parsed.success) throw new Error('INVALID_USAGE_METADATA');
	return parsed.data;
}

/** Explicit numeric projection only: never pass an API response to the ledger. */
export function tokenUsage(input: unknown): TokenUsage | null {
	if (!input || typeof input !== 'object') return null;
	const u = input as Record<string, unknown>;
	const cache = u.cache_creation as Record<string, unknown> | null;
	const tools = u.server_tool_use as Record<string, unknown> | null;
	const toolCounts = tools ? Object.values(tools) : [];
	if (toolCounts.some(n => typeof n !== 'number' || !Number.isSafeInteger(n) || n < 0)) return null;
	const parsed = usageSchema.safeParse({input: u.input_tokens, output: u.output_tokens,
		cacheRead: u.cache_read_input_tokens ?? 0, cacheWrite: u.cache_creation_input_tokens ?? 0,
		cacheWrite5m: cache?.ephemeral_5m_input_tokens ?? null, cacheWrite1h: cache?.ephemeral_1h_input_tokens ?? null,
		serverToolRequests: (toolCounts as number[]).reduce((n, v) => n + v, 0),
		tier: u.service_tier ?? null, speed: u.speed ?? null,
		geography: u.inference_geo == null ? null : ['global', 'us'].includes(u.inference_geo as string) ? u.inference_geo : 'other'});
	return parsed.success ? parsed.data : null;
}

export const PRICE_VERSION = '2026-12-02';
// USD / million tokens, standard direct Messages API. Recheck before changing models.
// https://platform.claude.com/docs/en/about-claude/pricing
const prices: Record<string, [number, number, number, number, number]> = {
	'claude-sonnet-4-6': [3, 15, 3.75, 6, 0.3],
	'claude-opus-4-6': [5, 25, 6.25, 10, 0.5],
	'claude-haiku-4-5': [1, 5, 1.25, 2, 0.1],
	'claude-haiku-4-5-20251001': [1, 5, 1.25, 2, 0.1],
	'claude-sonnet-5-5': [2, 10, 2.5, 4, 0.1],
	'claude-opus-5-5': [4, 20, 5, 8, 0.2],
};

export function estimateCost(model: string, input: TokenUsage | null): number | null {
	if (!input) return null;
	const u = checked(usageSchema, input);
	const rate = model === 'claude-haiku-5-5'
		? (u.input + u.cacheRead + u.cacheWrite > 100_000 ? [0.5, 2.5, 0.625, 1, 0.05] : [0.1, 0.5, 0.125, 0.2, 0.01])
		: prices[model];
	if (!rate || u.serverToolRequests || u.tier !== 'standard' ||
		u.speed === 'fast' || u.geography === 'other' || u.geography === null) return null;
	// Without a TTL split, a cache write's price is unknown, not assumed to be 5 minutes.
	if (u.cacheWrite && (u.cacheWrite5m === null || u.cacheWrite1h === null)) return null;
	if ((u.cacheWrite5m ?? 0) + (u.cacheWrite1h ?? 0) !== u.cacheWrite) return null;
	const [base, output, write5, write1, read] = rate;
	const cost = (u.input * base + u.output * output + u.cacheRead * read +
		(u.cacheWrite5m ?? 0) * write5 + (u.cacheWrite1h ?? 0) * write1) / 1_000_000;
	return cost * (u.geography === 'us' && !model.startsWith('claude-haiku-4-5') ? 1.1 : 1);
}

/** Append-only, content-free events in an ignored directory. No telemetry service. */
export class UsageLedger {
	readonly directory: string;
	constructor(directory = resolve(process.cwd(), 'logs/claude')) { this.directory = directory; }
	async append(input: unknown): Promise<void> {
		const event = checked(usageEventSchema, input);
		await mkdir(this.directory, {recursive: true, mode: 0o700});
		await appendFile(join(this.directory, 'usage.jsonl'), JSON.stringify(event) + '\n', {encoding: 'utf8', mode: 0o600});
	}
	async balance(amountUsd: number): Promise<void> {
		await this.append({...this.stamp(), type: 'balance', amountUsd, source: 'user_reported'});
	}
	async reuse(runId: string, operation: RequestMeta['operation'], items: number): Promise<void> {
		await this.append({...this.stamp(), type: 'reuse', runId, operation, items});
	}
	stamp() { return {eventId: randomUUID(), at: new Date().toISOString()}; }
	async read(): Promise<{events: UsageEvent[]; invalidLines: number}> {
		let content: string;
		try { content = await readFile(join(this.directory, 'usage.jsonl'), 'utf8'); }
		catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return {events: [], invalidLines: 0}; throw new Error('USAGE_LOG_UNREADABLE'); }
		const events: UsageEvent[] = [], ids = new Set<string>(); let invalidLines = 0;
		for (const line of content.split('\n').filter(Boolean)) {
			try {
				const event = checked(usageEventSchema, JSON.parse(line));
				if (ids.has(event.eventId)) { invalidLines++; continue; }
				ids.add(event.eventId); events.push(event);
			} catch { invalidLines++; }
		}
		return {events, invalidLines};
	}
}

interface Totals {attempts: number; responses: number; errors: number; pending: number; retries: number;
	validationFailures: number; acceptedOutputs: number; items: number; input: number; output: number; cacheRead: number; cacheWrite: number;
	estimatedUsd: number; unknownCharges: number; durationMs: number; reusedResults: number}
const empty = (): Totals => ({attempts: 0, responses: 0, errors: 0, pending: 0, retries: 0, validationFailures: 0,
	acceptedOutputs: 0, items: 0,
	input: 0, output: 0, cacheRead: 0, cacheWrite: 0, estimatedUsd: 0, unknownCharges: 0, durationMs: 0, reusedResults: 0});

export function summarize(events: UsageEvent[], invalidLines = 0) {
	const total = empty(), byOperation: Record<string, Totals> = {}, byModel: Record<string, Totals> = {}, byPromptVersion: Record<string, Totals> = {};
	const finished = new Map(events.filter((e): e is Extract<UsageEvent, {type: 'finished'}> => e.type === 'finished').map(e => [e.attemptId, e]));
	const rejected = new Set(events.filter(e => e.type === 'validation' && !e.accepted).map(e => (e as Extract<UsageEvent, {type: 'validation'}>).attemptId));
	const accepted = new Set(events.filter(e => e.type === 'validation' && e.accepted).map(e => (e as Extract<UsageEvent, {type: 'validation'}>).attemptId));
	const balances = events.filter((e): e is Extract<UsageEvent, {type: 'balance'}> => e.type === 'balance');
	const balance = balances[balances.length - 1] ?? null;
	const balanceIndex = balance ? events.indexOf(balance) : -1;
	const positions = new Map(events.map((event, index) => [event, index]));
	const starts = events.filter((e): e is Extract<UsageEvent, {type: 'started'}> => e.type === 'started');
	const startIds = new Set(starts.map(e => e.attemptId));
	const ends = events.filter((e): e is Extract<UsageEvent, {type: 'finished'}> => e.type === 'finished');
	const integrityIssues = starts.length - startIds.size + ends.length - finished.size +
		ends.filter(e => !startIds.has(e.attemptId)).length;
	let spentSinceBalance = 0, uncertainSinceBalance = 0;
	const seen = new Set<string>();
	for (const event of events) {
		if (event.type === 'reuse') {
			total.reusedResults++; (byOperation[event.operation] ??= empty()).reusedResults++; continue;
		}
		if (event.type !== 'started' || seen.has(event.attemptId)) continue;
		seen.add(event.attemptId);
		const end = finished.get(event.attemptId), u = end?.usage;
		const rows = [total, byOperation[event.operation] ??= empty(), byModel[end?.model ?? event.model] ??= empty(),
			byPromptVersion[`${event.operation}:${event.promptVersion}:${end?.model ?? event.model}`] ??= empty()];
		for (const row of rows) {
			row.attempts++; if (event.attempt > 1) row.retries++;
			if (!end) row.pending++; else if (end.outcome === 'response') row.responses++; else row.errors++;
			if (rejected.has(event.attemptId)) row.validationFailures++;
			if (accepted.has(event.attemptId)) row.acceptedOutputs++;
			row.items += event.items;
			row.input += u?.input ?? 0; row.output += u?.output ?? 0;
			row.cacheRead += u?.cacheRead ?? 0; row.cacheWrite += u?.cacheWrite ?? 0;
			row.durationMs += end?.durationMs ?? 0;
			if (end?.estimatedUsd == null) row.unknownCharges++; else row.estimatedUsd += end.estimatedUsd;
		}
		if (balance && positions.get(event)! > balanceIndex) {
			if (end?.estimatedUsd == null) uncertainSinceBalance++; else spentSinceBalance += end.estimatedUsd;
		} else if (balance && (!end || positions.get(end)! > balanceIndex)) {
			// Request straddles a manual balance snapshot: avoid guessing which side was billed.
			uncertainSinceBalance++;
		}
	}
	const remaining = balance && !uncertainSinceBalance && !invalidLines && !integrityIssues ? balance.amountUsd - spentSinceBalance : null;
	return {scope: 'this project only; token-based estimates, not live account billing', total, byOperation, byModel, byPromptVersion,
		invalidLines, integrityIssues, balance: balance ? {reportedUsd: balance.amountUsd, reportedAt: balance.at,
			pricedSpendSinceSnapshotUsd: spentSinceBalance, unknownChargesSinceSnapshot: uncertainSinceBalance,
			estimatedRemainingUsd: remaining} : null};
}
