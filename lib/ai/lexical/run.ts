import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { ClaudeRequestError, TrackedClaudeClient } from '../TrackedClaudeClient';
import { UsageLedger } from '../usage';
import { identityRequest, lexicalReviewRequest } from './requests';
import { validateIdentityRecovery, validateLexicalReview } from './validation';
import { IDENTITY_RECOVERY_PROMPT_VERSION } from './identity-prompt';
import { LEXICAL_REVIEW_PROMPT_VERSION } from './review-prompt';

export const LEXICAL_AI_MODEL = 'claude-sonnet-5-5';
export const LEXICAL_AI_PROVIDER = 'Claude Sonnet 5.5 API';

/** One paid Messages API call per batch; failures are returned, never retried silently. */
export async function runLexicalClaude(root: string, kind: 'identity' | 'lexical', input: unknown) {
	const identity = kind === 'identity';
	const started = performance.now();
	const done = (
		result: { state: 'complete'; output: unknown } | { state: 'failed'; error: string },
	) => ({
		...result,
		provider: LEXICAL_AI_PROVIDER,
		durationMs: Math.round(performance.now() - started),
	});
	try {
		const params = identity
			? identityRequest(input, LEXICAL_AI_MODEL)
			: lexicalReviewRequest(input, LEXICAL_AI_MODEL);
		const items = (input as { items: unknown[] }).items.length;
		const client = new TrackedClaudeClient(new UsageLedger(resolve(root, 'logs/claude')));
		const { value } = await client.request(
			params,
			{
				runId: randomUUID(),
				operation: 'dictionary',
				attempt: 1,
				items,
				promptVersion: identity ? IDENTITY_RECOVERY_PROMPT_VERSION : LEXICAL_REVIEW_PROMPT_VERSION,
			},
			(message) => {
				if (message.stop_reason !== 'end_turn') throw Error('INCOMPLETE_OR_REFUSED');
				const text = message.content
					.filter((b) => b.type === 'text')
					.map((b) => b.text)
					.join('');
				return identity
					? validateIdentityRecovery(input, JSON.parse(text))
					: validateLexicalReview(input, JSON.parse(text));
			},
			{ timeoutMs: 300000 },
		);
		return done({ state: 'complete', output: value });
	} catch (error) {
		return done({
			state: 'failed',
			error: error instanceof ClaudeRequestError ? error.code : 'CLAUDE_FAILED',
		});
	}
}
