import Anthropic from '@anthropic-ai/sdk';
import type {Message, MessageCreateParamsNonStreaming} from '@anthropic-ai/sdk/resources/messages';
import {randomUUID} from 'node:crypto';
import {UsageLedger, requestMetaSchema, checked, tokenUsage, estimateCost, PRICE_VERSION} from './usage';

export class ClaudeRequestError extends Error {
	constructor(readonly code: 'MISSING_API_KEY' | 'INVALID_REQUEST_METADATA' | 'API_ERROR' | 'CANCELLED' |
		'INVALID_OUTPUT' | 'USAGE_LOG_WRITE_FAILED') { super(code); this.name = 'ClaudeRequestError'; }
}

/** Direct Messages API only. Creating this client does not call Claude. */
export class TrackedClaudeClient {
	private readonly client: Anthropic;
	constructor(private readonly ledger = new UsageLedger(), apiKey = process.env.ANTHROPIC_API_KEY) {
		if (!apiKey || apiKey.includes('your_')) throw new ClaudeRequestError('MISSING_API_KEY');
		this.client = new Anthropic({apiKey, baseURL: 'https://api.anthropic.com', maxRetries: 0,
			logLevel: 'off', openTelemetry: false, timeout: 60_000});
	}
	async request<T>(params: MessageCreateParamsNonStreaming, metaInput: unknown,
		validate: (message: Message) => T | Promise<T>, options: {signal?: AbortSignal} = {}): Promise<{value: T; attemptId: string}> {
		const meta = checked(requestMetaSchema, metaInput), attemptId = randomUUID();
		if (options.signal?.aborted) throw new ClaudeRequestError('CANCELLED');
		// Validate allowlisted metadata before any request; never log params or exceptions.
		try { await this.ledger.append({...this.ledger.stamp(), type: 'started', attemptId, ...meta,
			model: params.model, maxOutputTokens: params.max_tokens}); }
		catch { throw new ClaudeRequestError('USAGE_LOG_WRITE_FAILED'); }
		const started = performance.now(); let response: Message;
		try {
			response = await this.client.messages.create({...params, stream: false,
				service_tier: params.service_tier ?? 'standard_only'}, {signal: options.signal, maxRetries: 0});
		} catch (error) {
			const status = error instanceof Anthropic.APIError ? error.status ?? null : null;
			try { await this.ledger.append({...this.ledger.stamp(), type: 'finished', attemptId,
				outcome: options.signal?.aborted ? 'cancelled' : 'error', model: params.model,
				durationMs: Math.round(performance.now() - started), status, usage: null, estimatedUsd: null, priceVersion: null}); }
			catch { throw new ClaudeRequestError('USAGE_LOG_WRITE_FAILED'); }
			throw new ClaudeRequestError(options.signal?.aborted ? 'CANCELLED' : 'API_ERROR');
		}
		const usage = tokenUsage(response.usage);
		// The rate card covers plain Messages calls, not extra tool/service charges.
		const estimatedUsd = params.tools?.length || response.content.some(block => block.type === 'server_tool_use')
			? null : estimateCost(response.model, usage);
		try { await this.ledger.append({...this.ledger.stamp(), type: 'finished', attemptId, outcome: 'response',
			model: response.model, durationMs: Math.round(performance.now() - started), status: 200,
			usage, estimatedUsd, priceVersion: estimatedUsd === null ? null : PRICE_VERSION}); }
		catch { throw new ClaudeRequestError('USAGE_LOG_WRITE_FAILED'); }
		let value: T;
		try { value = await validate(response); }
		catch {
			try { await this.ledger.append({...this.ledger.stamp(), type: 'validation', attemptId, accepted: false}); }
			catch { throw new ClaudeRequestError('USAGE_LOG_WRITE_FAILED'); }
			throw new ClaudeRequestError('INVALID_OUTPUT');
		}
		try { await this.ledger.append({...this.ledger.stamp(), type: 'validation', attemptId, accepted: true}); }
		catch { throw new ClaudeRequestError('USAGE_LOG_WRITE_FAILED'); }
		return {value, attemptId};
	}
}
