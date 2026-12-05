import { Messages, type Message } from '@anthropic-ai/sdk/resources/messages';
import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { TrackedClaudeClient } from '../TrackedClaudeClient';
import { UsageLedger } from '../usage';

const marker = 'UNRETAINED_SYNTHETIC_CONTENT';
const response: Message = {
	id: 'synthetic-message',
	type: 'message',
	role: 'assistant',
	model: 'claude-sonnet-4-6',
	container: null,
	diagnostics: null,
	stop_details: null,
	content: [{ type: 'text', text: marker, citations: [] }],
	stop_reason: 'end_turn',
	stop_sequence: null,
	usage: {
		input_tokens: 1000,
		output_tokens: 100,
		service_tier: 'standard',
		speed: 'standard',
		inference_geo: 'global',
		cache_creation: null,
		cache_creation_input_tokens: null,
		cache_read_input_tokens: null,
		output_tokens_details: null,
		server_tool_use: null,
	},
};
const params = {
	model: 'claude-sonnet-4-6',
	max_tokens: 100,
	messages: [{ role: 'user' as const, content: marker }],
};
const meta = () => ({
	runId: randomUUID(),
	operation: 'diagnostic' as const,
	attempt: 1,
	items: 1,
	promptVersion: 'test-v1',
});

// Only the SDK transport is replaced; validation and the on-disk ledger are real.
describe('tracked Claude request boundary (offline)', () => {
	let directory: string;
	let ledger: UsageLedger;
	let send: jest.SpyInstance;
	beforeEach(async () => {
		directory = await mkdtemp(join(tmpdir(), 'bocaditos-client-test-'));
		ledger = new UsageLedger(directory);
		send = jest.spyOn(Messages.prototype, 'create').mockResolvedValue(response);
	});
	afterEach(async () => {
		jest.restoreAllMocks();
		await rm(directory, { recursive: true, force: true });
	});
	const client = () => new TrackedClaudeClient(ledger, 'synthetic-offline-key');
	it('records accounting and validated output status without prompts or response content', async () => {
		const validate = jest.fn(() => ({ accepted: true }));
		await expect(client().request(params, meta(), validate)).resolves.toMatchObject({
			value: { accepted: true },
		});
		expect(send).toHaveBeenCalledWith(
			expect.objectContaining({ stream: false, service_tier: 'standard_only' }),
			expect.objectContaining({ maxRetries: 0 }),
		);
		expect(validate).toHaveBeenCalledWith(response);
		const { events } = await ledger.read();
		expect(events.map((e) => e.type)).toEqual(['started', 'finished', 'validation']);
		expect(events[1]).toMatchObject({ outcome: 'response', estimatedUsd: 0.0045 });
		expect(events[2]).toMatchObject({ accepted: true });
		expect(await readFile(join(directory, 'usage.jsonl'), 'utf8')).not.toContain(marker);
	});
	it('accounts for a response even when its task output is rejected', async () => {
		await expect(
			client().request(params, meta(), () => {
				throw new Error(marker);
			}),
		).rejects.toMatchObject({ code: 'INVALID_OUTPUT' });
		const { events } = await ledger.read();
		expect(events[1]).toMatchObject({ outcome: 'response', estimatedUsd: 0.0045 });
		expect(events[2]).toMatchObject({ accepted: false });
		expect(JSON.stringify(events)).not.toContain(marker);
	});
	it('rejects a malformed envelope before invoking the task validator', async () => {
		send.mockResolvedValue(null);
		const validate = jest.fn();
		await expect(client().request(params, meta(), validate)).rejects.toMatchObject({
			code: 'INVALID_OUTPUT',
		});
		expect(validate).not.toHaveBeenCalled();
		const { events } = await ledger.read();
		expect(events[1]).toMatchObject({ estimatedUsd: null, usage: null });
		expect(events[2]).toMatchObject({ accepted: false });
	});
	it('records unknown cost for malformed usage instead of failing successful task validation', async () => {
		send.mockResolvedValue({ ...response, usage: { input_tokens: -1 } });
		await client().request(params, meta(), () => 'validated');
		expect((await ledger.read()).events[1]).toMatchObject({ estimatedUsd: null, usage: null });
	});
	it('never sends when the initial ledger write fails', async () => {
		jest.spyOn(ledger, 'append').mockRejectedValueOnce(new Error('synthetic write failure'));
		await expect(client().request(params, meta(), () => null)).rejects.toMatchObject({
			code: 'USAGE_LOG_WRITE_FAILED',
		});
		expect(send).not.toHaveBeenCalled();
	});
	it('never sends an already cancelled request', async () => {
		await expect(
			client().request(params, meta(), () => null, { signal: AbortSignal.abort() }),
		).rejects.toMatchObject({ code: 'CANCELLED' });
		expect(send).not.toHaveBeenCalled();
		expect((await ledger.read()).events).toEqual([]);
	});
	it('records transport failures without retaining the upstream error', async () => {
		send.mockRejectedValue(new Error(marker));
		await expect(client().request(params, meta(), () => null)).rejects.toMatchObject({
			code: 'API_ERROR',
		});
		const { events } = await ledger.read();
		expect(events[1]).toMatchObject({ outcome: 'error', estimatedUsd: null });
		expect(JSON.stringify(events)).not.toContain(marker);
	});
});
