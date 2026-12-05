import { z } from 'zod/v4';
import { resolve } from 'node:path';
import { clarificationReportSchema } from '../../lib/contracts/clarification/report';
import { dictionaryEvidenceSchema } from '../../lib/contracts/providers/kaikki/report';
import { vocabularyReportSchema } from '../../lib/contracts/vocabulary/report';
import { validateIdentityRecovery, validateIdentityInput } from '../../lib/ai/lexical/validation';
import { createMorphologyService } from '../../lib/linguistics/MorphologyService';
import { KaikkiDictionaryService } from '../../lib/linguistics/KaikkiDictionaryService';
import { ElelexService } from '../../lib/linguistics/ElelexService';
import { EnglishVocabularyService } from '../../lib/linguistics/EnglishVocabularyService';
import { SongOrchestrator } from '../../lib/pipelines/song/SongOrchestrator';
import { DictionaryIndex } from '../../lib/pipelines/song/DictionaryIndex';
import { recoveredLookupWords } from '../../lib/pipelines/lexical-ai/lookup-plan';
import { projectReviewItems } from '../../lib/pipelines/lexical-ai/review-projection';
import { planLexicalReview } from '../../lib/pipelines/lexical-ai/planning';
import {
	lexicalReviewInputSchema,
	type LexicalReviewItem,
} from '../../lib/contracts/lexical-ai/review-input';
import { LEXICAL_REVIEW_PROMPT } from '../../lib/ai/lexical/review-prompt';

let finalEnrichment:
	| ((words: string[]) => Promise<Awaited<ReturnType<SongOrchestrator['prepareLexicon']>>>)
	| undefined;
export async function runFinalLookups(words: string[]) {
	if (!finalEnrichment) throw Error('NOT_PREPARED');
	const result = await finalEnrichment([...new Set(words)]);
	return {
		forms: result.clarification.forms,
		dictionaryEvidence: result.dictionaryEvidence,
		vocabularyEvidence: result.vocabularyEvidence,
	};
}
export async function prepareFollowup(root: string) {
	const comparison = z
		.object({
			input: z.unknown(),
			results: z.array(z.object({ model: z.string(), state: z.string(), output: z.unknown() })),
		})
		.parse(await fetch('http://127.0.0.1:4323/data').then((r) => r.json()));
	const input = validateIdentityInput(comparison.input);
	const selected = comparison.results.find(
		(r: { model: string; state: string }) =>
			r.model === 'claude-sonnet-5-5' && r.state === 'complete',
	);
	if (!selected) throw Error('SONNET_RESULT_REQUIRED');
	const output = validateIdentityRecovery(input, selected.output);
	const before = z
		.object({
			clarification: z.unknown(),
			dictionaryEvidence: z.unknown(),
			vocabularyEvidence: z.unknown(),
		})
		.parse(
			await fetch('http://127.0.0.1:4318/api/process', {
				method: 'POST',
				headers: { Origin: 'http://127.0.0.1:4318', 'X-Song-Inspector': '1' },
				body: '{}',
			}).then((r) => r.json()),
		);

	const baseline = clarificationReportSchema.parse(before.clarification);
	const beforeDictionary = dictionaryEvidenceSchema.parse(before.dictionaryEvidence);
	const beforeVocabulary = before.vocabularyEvidence
		? vocabularyReportSchema.parse(before.vocabularyEvidence)
		: null;
	const words = recoveredLookupWords(input, output);
	const morphology = createMorphologyService(resolve(root, 'logs/morphology/unimorph-spa.tsv'));
	const dictionary = new KaikkiDictionaryService();
	const vocabulary = new EnglishVocabularyService(
		new ElelexService(resolve(root, 'logs/vocabulary/ELELex.tsv')),
		resolve(root, 'logs/vocabulary/EFLLex.tsv'),
	);
	const orchestrator = new SongOrchestrator(
		new DictionaryIndex([], 'recovery-followup-v1'),
		'recovery-followup-v1',
	);
	finalEnrichment = async (extra) => {
		const text = extra.join('\n');
		return orchestrator.prepareLexicon(
			{
				text,
				segmentationVersion: 'final-independent-lookups-v1',
				passages: [{ start: 0, end: text.length }],
			},
			morphology,
			{ dictionary, vocabulary },
		);
	};
	const text = words.join('\n');
	const after = await orchestrator.prepareLexicon(
		{
			text,
			segmentationVersion: 'independent-lookup-forms-v1',
			passages: [{ start: 0, end: text.length }],
		},
		morphology,
		{ dictionary, vocabulary },
	);
	const recovery = [{ input, output }];
	const recoveredItems = projectReviewItems(
		after.clarification,
		after.dictionaryEvidence,
		recovery,
		after.vocabularyEvidence,
	);
	const baseItems = projectReviewItems(baseline, beforeDictionary, [], beforeVocabulary);
	// New source evidence wins for repeated identities. IDs are reassigned once after deduplication.
	const key = (i: LexicalReviewItem) =>
		JSON.stringify([i.target.lemma, i.target.partOfSpeech, i.target.kind, i.target.nameKind]);
	const merged = new Map(baseItems.map((i) => [key(i), i]));
	for (const item of recoveredItems) merged.set(key(item), item);
	const broadBatches = planLexicalReview(
		[...merged.values()].filter((i) => i.target.kind === 'LEXICAL'),
		new Set(),
	);
	const recoveredKeys = new Set(recoveredItems.map(key));
	const allItems = broadBatches.flatMap((b) => b.items);
	const missing = (i: LexicalReviewItem) => !i.existingMeanings.length;
	const targeted = allItems.filter(
		(i) =>
			recoveredKeys.has(key(i)) &&
			missing(i) &&
			['AVAILABLE', 'NOT_FOUND'].includes(i.evidenceStatus),
	);
	const targetedBatches = Array.from({ length: Math.ceil(targeted.length / 20) }, (_, i) =>
		lexicalReviewInputSchema.parse({
			version: 'lexical-review-v3',
			purpose: 'FILL_REQUIRED_GAPS',
			language: 'es',
			items: targeted.slice(i * 20, i * 20 + 20),
		}),
	);
	const rows = input.items.map((item) => {
		const result = output.items.find((r) => r.itemId === item.itemId)!;
		const old = baseline.forms.find((f) => f.form === item.writtenForm);
		const identities = new Set(result.candidates.flatMap((c) => [c.standardForm, c.lemma]));
		const reports = after.clarification.forms.filter((f) => identities.has(f.form));
		const discovered = new Set([
			...identities,
			...reports.flatMap((f) => [
				...f.candidates.map((c) => c.lemma),
				...f.decompositions.flatMap((d) => d.components.map((c) => c.lemma)),
			]),
		]);
		const entries = recoveredItems.filter((i) => discovered.has(i.target.lemma));
		const oldMeanings = [...new Set(old?.candidates.flatMap((c) => c.englishMeanings) ?? [])];
		const providerIssues = reports.flatMap((f) => [
			...f.failedSources,
			...(f.reasons.includes('NOT_CHECKED') ? [f.form + ': incomplete checks'] : []),
		]);
		return {
			word: item.writtenForm,
			outcome: result.outcome,
			before: {
				identities: old?.candidates.map((c) => c.lemma + ' · ' + c.partOfSpeech) ?? [],
				meanings: oldMeanings,
			},
			identityProposals: result.candidates,
			after: entries.map((i) => ({
				lemma: i.target.lemma,
				partOfSpeech: i.target.partOfSpeech,
				kind: i.target.kind,
				matchesRecovery: result.candidates.some(
					(c) =>
						c.lemma === i.target.lemma &&
						c.partOfSpeech === i.target.partOfSpeech &&
						c.kind === i.target.kind,
				),
				meanings: i.existingMeanings.flatMap((m) => m.englishMeanings),
				state: i.evidenceStatus,
				frequency: i.frequencyEvidence,
			})),
			addedMeanings: [
				...new Set(entries.flatMap((i) => i.existingMeanings.flatMap((m) => m.englishMeanings))),
			].filter((m) => !oldMeanings.includes(m)),
			providerIssues: [...new Set(providerIssues)],
			reviewTargetIds: allItems
				.filter((i) => discovered.has(i.target.lemma) && recoveredKeys.has(key(i)))
				.map((i) => i.target.targetId),
		};
	});
	return {
		state: 'ready',
		identityModel: 'claude-sonnet-5-5',
		words,
		rows,
		targetedBatches,
		broadBatches,
		prompt: LEXICAL_REVIEW_PROMPT,
		counts: {
			originalForms: input.items.length,
			lookupStrings: words.length,
			recoveredIdentities: recoveredItems.length,
			targeted: targeted.length,
			broadIdentities: allItems.length,
			broadBatches: broadBatches.length,
			nameIdentities: recoveredItems.filter((i) => i.target.kind === 'PROPER_NAME').length,
			providerRetryForms: after.clarification.counts.retryForms,
			uncheckedForms: after.clarification.counts.uncheckedForms,
		},
		acceptedDictionaryWrites: 0 as const,
		aiResults: [] as unknown[],
	};
}
