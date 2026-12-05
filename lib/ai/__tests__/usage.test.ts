import { randomUUID } from 'node:crypto';
import { appendFile, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { anthropicUsageSchema } from '../../contracts/providers/anthropic/raw/usage';
import type { UsageEvent } from '../../contracts/ai/usage-event';
import { estimateCost, summarize, tokenUsage, UsageLedger } from '../usage';

const raw = {
	input_tokens: 1000,
	output_tokens: 100,
	service_tier: 'standard',
	speed: 'standard',
	inference_geo: 'global',
};
const stamp = () => ({ eventId: randomUUID(), at: '2026-12-04T12:00:00.000Z' });
const balance = (): UsageEvent => ({
	...stamp(),
	type: 'balance',
	amountUsd: 5,
	source: 'user_reported',
});
const started = (): Extract<UsageEvent, { type: 'started' }> => ({
	...stamp(),
	type: 'started',
	attemptId: randomUUID(),
	runId: randomUUID(),
	operation: 'diagnostic',
	attempt: 1,
	items: 1,
	promptVersion: 'test-v1',
	model: 'claude-sonnet-4-6',
	maxOutputTokens: 100,
});
const finished = (
	start: ReturnType<typeof started>,
	estimatedUsd: number | null = 0.1,
): UsageEvent => ({
	...stamp(),
	type: 'finished',
	attemptId: start.attemptId,
	model: start.model,
	outcome: 'response',
	durationMs: 10,
	status: 200,
	usage: tokenUsage(raw),
	estimatedUsd,
	priceVersion: estimatedUsd === null ? null : '2026-12-02',
});

describe('Claude usage projection and conservative pricing', () => {
	it('strips unselected data before numeric accounting', () => {
		expect(anthropicUsageSchema.parse({ ...raw, text: 'UNRETAINED_SYNTHETIC_CONTENT' })).toEqual(
			raw,
		);
		expect(tokenUsage(raw)).toMatchObject({
			input: 1000,
			output: 100,
			cacheRead: 0,
			cacheWrite: 0,
			cacheWrite5m: null,
			cacheWrite1h: null,
			serverToolRequests: 0,
			geography: 'global',
		});
	});
	const invalidCounters = [
		'input_tokens',
		'output_tokens',
		'cache_read_input_tokens',
		'cache_creation_input_tokens',
	].flatMap((field) =>
		[-1, 0.5, NaN, Infinity, '10', Number.MAX_SAFE_INTEGER + 1].map((value) => ({ field, value })),
	);
	it.each(invalidCounters)('rejects invalid $field counter (%#)', ({ field, value }) => {
		expect(tokenUsage({ ...raw, [field]: value })).toBeNull();
	});
	it.each(
		['cache_creation', 'server_tool_use'].flatMap((field) =>
			[false, 'data', [], 3].map((value) => ({ field, value })),
		),
	)('rejects malformed $field object (%#)', ({ field, value }) => {
		expect(tokenUsage({ ...raw, [field]: value })).toBeNull();
	});
	it.each(
		[
			{ ...raw, inference_geo: 3 },
			{ ...raw, service_tier: 'new-tier' },
			{ ...raw, speed: 'new-speed' },
			{ ...raw, cache_creation: { ephemeral_1h_input_tokens: -1 } },
			{ ...raw, server_tool_use: { future_requests: '1' } },
			null,
			[],
		].map((input) => ({ input })),
	)('does not convert malformed accounting into a free request (%#)', ({ input }) => {
		expect(tokenUsage(input)).toBeNull();
		expect(estimateCost('claude-sonnet-4-6', tokenUsage(input))).toBeNull();
	});
	it('counts future numeric service counters and leaves their price unknown', () => {
		const usage = tokenUsage({ ...raw, server_tool_use: { future_requests: 2 } })!;
		expect(usage.serverToolRequests).toBe(2);
		expect(estimateCost('claude-sonnet-4-6', usage)).toBeNull();
	});
	it('prices supported usage and cache TTL splits using the recorded rate card', () => {
		expect(estimateCost('claude-sonnet-4-6', tokenUsage(raw))).toBeCloseTo(0.0045);
		const cached = tokenUsage({
			...raw,
			cache_creation_input_tokens: 100,
			cache_creation: { ephemeral_5m_input_tokens: 40, ephemeral_1h_input_tokens: 60 },
		});
		expect(estimateCost('claude-sonnet-4-6', cached)).toBeCloseTo(0.00501);
	});
	it.each([
		{ ...raw, inference_geo: 'new-region' },
		{ ...raw, inference_geo: null },
		{ ...raw, service_tier: 'priority' },
		{ ...raw, speed: 'fast' },
		{ ...raw, cache_creation_input_tokens: 100 },
		{
			...raw,
			cache_creation_input_tokens: 100,
			cache_creation: { ephemeral_5m_input_tokens: 40, ephemeral_1h_input_tokens: 50 },
		},
	])('keeps unsupported or incomplete pricing unknown (%#)', (input) => {
		expect(estimateCost('claude-sonnet-4-6', tokenUsage(input))).toBeNull();
	});
	it('keeps unknown models unpriced', () => {
		expect(estimateCost('claude-unpriced-model', tokenUsage(raw))).toBeNull();
	});
});

describe('credit estimates and ledger integrity', () => {
	it('subtracts priced spending and accounts for rejected paid output', () => {
		const start = started();
		const result = summarize([
			balance(),
			start,
			finished(start),
			{ ...stamp(), type: 'validation', attemptId: start.attemptId, accepted: false },
		]);
		expect(result.balance?.estimatedRemainingUsd).toBeCloseTo(4.9);
		expect(result.total).toMatchObject({
			attempts: 1,
			responses: 1,
			validationFailures: 1,
			acceptedOutputs: 0,
			unknownCharges: 0,
		});
	});
	it('does not guess charges for pending, unpriced or snapshot-straddling requests', () => {
		const start = started();
		for (const events of [
			[balance(), start],
			[balance(), start, finished(start, null)],
			[start, balance(), finished(start)],
		]) {
			expect(summarize(events).balance?.estimatedRemainingUsd).toBeNull();
		}
	});
	it('allows a later owner snapshot to reconcile earlier completed unknown charges', () => {
		const start = started();
		expect(
			summarize([start, finished(start, null), balance()]).balance?.estimatedRemainingUsd,
		).toBe(5);
	});
	it('does not report remaining credit when events are corrupt or duplicate attempts', () => {
		const start = started(),
			end = finished(start);
		expect(summarize([balance(), start, end], 1).balance?.estimatedRemainingUsd).toBeNull();
		const duplicate = summarize([balance(), start, { ...start, ...stamp() }, end]);
		expect(duplicate.integrityIssues).toBe(1);
		expect(duplicate.balance?.estimatedRemainingUsd).toBeNull();
	});
	it('rejects content-bearing writes and reports duplicate/corrupt lines without returning their content', async () => {
		const directory = await mkdtemp(join(tmpdir(), 'bocaditos-usage-test-'));
		try {
			const ledger = new UsageLedger(directory);
			const event = balance();
			await ledger.append(event);
			await expect(
				ledger.append({ ...event, text: 'UNRETAINED_SYNTHETIC_CONTENT' }),
			).rejects.toThrow('INVALID_USAGE_METADATA');
			const file = join(directory, 'usage.jsonl');
			expect(await readFile(file, 'utf8')).not.toContain('UNRETAINED_SYNTHETIC_CONTENT');
			await appendFile(file, JSON.stringify(event) + '\ninvalid synthetic line\n');
			expect(await ledger.read()).toEqual({ events: [event], invalidLines: 2 });
		} finally {
			await rm(directory, { recursive: true, force: true });
		}
	});
});
