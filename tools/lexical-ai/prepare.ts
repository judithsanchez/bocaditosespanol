import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createMorphologyService } from '../../lib/linguistics/MorphologyService';
import { KaikkiDictionaryService } from '../../lib/linguistics/KaikkiDictionaryService';
import { SongOrchestrator } from '../../lib/pipelines/song/SongOrchestrator';
import { DictionaryIndex } from '../../lib/pipelines/song/DictionaryIndex';
import { planIdentityRecovery, planLexicalReview } from '../../lib/pipelines/lexical-ai/planning';
import { projectReviewItems } from '../../lib/pipelines/lexical-ai/review-projection';
import { runLexicalAi } from '../../lib/pipelines/lexical-ai/workflow';
import { validateIdentityRecovery, validateLexicalReview } from '../../lib/ai/lexical/validation';
import { identityRequest, lexicalReviewRequest } from '../../lib/ai/lexical/requests';
import { IDENTITY_RECOVERY_PROMPT } from '../../lib/ai/lexical/identity-prompt';
import { LEXICAL_REVIEW_PROMPT } from '../../lib/ai/lexical/review-prompt';
import { TrackedClaudeClient } from '../../lib/ai/TrackedClaudeClient';
import { UsageLedger } from '../../lib/ai/usage';

export async function prepareExperiment(root: string, runAi: boolean) {
	const original = ['avelino', "desafina'o", 'tumbao'];
	const morphology = createMorphologyService(resolve(root, 'logs/morphology/unimorph-spa.tsv'));
	const dictionary = new KaikkiDictionaryService();
	const orchestrator = new SongOrchestrator(
		new DictionaryIndex([], 'lexical-prototype-v1'),
		'lexical-prototype-v1',
	);
	const words = new Set(original);
	const enrich = async (extra: string[] = []) => {
		extra.forEach((w) => words.add(w));
		const text = [...words].join('\n');
		return orchestrator.prepareLexicon(
			{
				text,
				segmentationVersion: 'standalone-lexical-probe-v1',
				passages: [{ start: 0, end: text.length }],
			},
			morphology,
			{ dictionary },
		);
	};
	const initial = await enrich();
	const completed = new Set<string>();
	const artifact: { [key: string]: unknown } = {
		state: 'preview',
		tokens: original,
		identityPrompt: IDENTITY_RECOVERY_PROMPT,
		reviewPrompt: LEXICAL_REVIEW_PROMPT,
		identityInputs: planIdentityRecovery(initial.clarification, initial.source),
		initialReviewInputs: planLexicalReview(
			projectReviewItems(initial.clarification, initial.dictionaryEvidence),
			completed,
		),
		note: 'Preview only. Review inputs are rebuilt after identity recovery. Round 1 includes original context; this standalone probe uses isolated forms, not song sentences. No conjugation tables are sent.',
	};
	if (!runAi) return artifact;
	const apiKey = process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_CODE;
	if (!apiKey) throw new Error('API_KEY_MISSING');
	const client = new TrackedClaudeClient(new UsageLedger(), apiKey),
		runId = randomUUID(),
		metrics: unknown[] = [];
	const call = async (
		request: ReturnType<typeof identityRequest>,
		version: string,
		count: number,
		validate: (value: unknown) => unknown,
	) => {
		const response = await client.request(
			request,
			{ runId, operation: 'diagnostic', attempt: 1, items: count, promptVersion: version },
			(m) => {
				if (m.stop_reason !== 'end_turn') throw new Error('INCOMPLETE_OUTPUT');
				return validate(
					JSON.parse(
						m.content
							.filter((b) => b.type === 'text')
							.map((b) => b.text)
							.join(''),
					) as unknown,
				);
			},
			{ timeoutMs: 180000 },
		);
		metrics.push({ attemptId: response.attemptId });
		return response.value;
	};
	const model = 'claude-sonnet-5-5';
	artifact.result = await runLexicalAi(initial, completed, {
		recoverIdentity: (input) =>
			call(identityRequest(input, model), 'identity-recovery-v2', input.items.length, (value) =>
				validateIdentityRecovery(input, value),
			),
		reviewLexicon: (input) =>
			call(lexicalReviewRequest(input, model), 'lexical-review-v3', input.items.length, (value) =>
				validateLexicalReview(input, value),
			),
		enrich: (extra) => enrich(extra),
	});
	// Expose only compact reports, never synthetic source or tool paradigms in the artifact.
	const result = artifact.result as Awaited<ReturnType<typeof runLexicalAi>>;
	artifact.result = {
		identity: result.identity,
		review: result.review,
		recoveredWords: result.recoveredWords,
		finalWords: result.finalWords,
		finalClarification: result.finalEvidence.clarification,
		acceptedDictionaryWrites: 0,
	};
	artifact.state = 'complete';
	artifact.model = model;
	artifact.metrics = metrics;
	return artifact;
}
