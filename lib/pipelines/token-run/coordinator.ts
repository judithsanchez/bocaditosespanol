import { projectDictionaryBatch } from '../../database/project';
import { resolve } from 'node:path';
import { createMorphologyService } from '../../linguistics/MorphologyService';
import { KaikkiDictionaryService } from '../../linguistics/KaikkiDictionaryService';
import { ElelexService } from '../../linguistics/ElelexService';
import { SongOrchestrator } from '../song/SongOrchestrator';
import { DictionaryIndex } from '../song/DictionaryIndex';
import { sourceInputSchema, type SourceInput } from '../song/source';
import { reconcileClarification } from '../song/clarification';
import { projectReviewItems } from '../lexical-ai/review-projection';
import { planIdentityRecovery, planLexicalReview } from '../lexical-ai/planning';
import { validateIdentityRecovery, validateLexicalReview } from '../../ai/lexical/validation';
import type { IdentityRecoveryInput } from '../../contracts/lexical-ai/identity-input';
import type { IdentityRecoveryOutput } from '../../contracts/lexical-ai/identity-output';
import type {
	LexicalReviewInput,
	LexicalReviewItem,
} from '../../contracts/lexical-ai/review-input';
import type { LexicalReviewOutput } from '../../contracts/lexical-ai/review-output';
import { tokenRunResultSchema, type TokenRunWord } from '../../contracts/token-run/result';
import { mergeEvidence, canonicalReviewItems } from './evidence';

export interface TokenRunPorts {
	identity(input: IdentityRecoveryInput): Promise<unknown>;
	cachedIdentity?(input: IdentityRecoveryInput): Promise<IdentityRecoveryOutput['items']>;
	lexical(input: LexicalReviewInput): Promise<unknown>;
	progress(stage: string, detail: string): void;
	skipForms?: ReadonlySet<string>;
	lookupKnown?(forms: string[]): Promise<Map<string, TokenRunWord>>;
	readCache?(): Promise<unknown>;
	writeCache?(value: unknown): Promise<void>;
}
const key = (lemma: string, pos: string) => JSON.stringify([lemma, pos]);
/** One song, two bounded AI workflows. Ordinary failures remain exceptions, never fabricated meanings. */
export async function processTokens(root: string, sourceInput: SourceInput, ports: TokenRunPorts) {
	const input = sourceInputSchema.parse(sourceInput);
	const dictionary = new KaikkiDictionaryService();
	if (ports.readCache) {
		try {
			const cached = await ports.readCache();
			if (cached) dictionary.restore(cached);
		} catch {
			ports.progress('sources', 'Ignoring incompatible source cache');
		}
	}
	const morphology = createMorphologyService(resolve(root, 'logs/morphology/unimorph-spa.tsv'));
	const vocabulary = new ElelexService(resolve(root, 'logs/vocabulary/ELELex.tsv'));
	const accepted = new DictionaryIndex([], 'token-run-v1');
	const orchestrator = new SongOrchestrator(accepted, 'token-run-v1');
	ports.progress('sources', 'Preparing source and ordinary evidence');
	let original = await orchestrator.prepareLexicon(input, morphology, {
		dictionary,
		vocabulary,
		skipForms: ports.skipForms,
	});
	let evidence = original.dictionaryEvidence!;
	await ports.writeCache?.(dictionary.snapshot());
	// Bounded retry; retain good lookups. Respect Kaikki cache/Retry-After policy.
	for (let attempt = 0; attempt < 2 && original.clarification.counts.retryForms; attempt++) {
		ports.progress('sources', `Retrying unavailable sources (${attempt + 1}/2)`);
		await new Promise((r) => setTimeout(r, 31_000));
		const next = await orchestrator.prepareLexicon(input, morphology, {
			dictionary,
			vocabulary,
			skipForms: ports.skipForms,
		});
		evidence = mergeEvidence(evidence, next.dictionaryEvidence!);
		await ports.writeCache?.(dictionary.snapshot());
		original = {
			...next,
			dictionaryEvidence: evidence,
			clarification: reconcileClarification(next.source, accepted, next.report, evidence),
		};
	}
	const identity: Array<{ input: IdentityRecoveryInput; output: IdentityRecoveryOutput }> = [];
	const errors: string[] = [];

	// Reuse context-validated identities even if today's providers are unavailable.
	if (ports.cachedIdentity) {
		const cacheReport = {
			...original.clarification,
			forms: original.clarification.forms.map((f) => ({
				...f,
				reasons: f.reasons.filter((r) => r !== 'PROVIDER_RETRY' && r !== 'NOT_CHECKED'),
			})),
		};
		for (const batch of planIdentityRecovery(cacheReport, original.source)) {
			const rows = await ports.cachedIdentity(batch);
			const input = {
				...batch,
				items: batch.items.filter((i) => rows.some((r) => r.itemId === i.itemId)),
			};
			if (rows.length)
				identity.push({ input, output: validateIdentityRecovery(input, { items: rows }) });
		}
	}
	const reusedForms = new Set(identity.flatMap((b) => b.input.items.map((i) => i.writtenForm)));
	const pendingReport = {
		...original.clarification,
		forms: original.clarification.forms.filter((f) => !reusedForms.has(f.form)),
	};
	for (const batch of planIdentityRecovery(pendingReport, original.source)) {
		ports.progress('identity', `Recovering ${batch.items.length} forms`);
		try {
			identity.push({
				input: batch,
				output: validateIdentityRecovery(batch, await ports.identity(batch)),
			});
		} catch {
			errors.push('IDENTITY_CALL_FAILED');
		}
	}
	const extra = [
		...new Set(
			identity.flatMap((b) =>
				b.output.items.flatMap((r, i) =>
					r.candidates
						.filter((c) => c.kind === 'LEXICAL' || c.standardForm !== b.input.items[i].writtenForm)
						.flatMap((c) => [c.standardForm, c.lemma]),
				),
			),
		),
	];
	let recovered: typeof original | null = null;
	const knownRecovered = new Map<string, TokenRunWord>();
	const hydrate = (rows: LexicalReviewItem[]) => {
		for (const word of knownRecovered.values())
			for (const entry of word.entries) {
				if (!entry.meanings.length) continue;
				let item = rows.find(
					(i) =>
						i.target.lemma === entry.target.lemma &&
						i.target.partOfSpeech === entry.target.partOfSpeech &&
						i.target.kind === 'LEXICAL',
				);
				if (!item) {
					item = {
						target: { ...entry.target, targetId: 'db-' + entry.target.targetId },
						status: 'INCOMPLETE',
						existingMeanings: [],
						knownVariants: [],
						frequencyEvidence: { spanishState: 'NOT_CHECKED', spanish: [], englishProxy: [] },
						evidenceStatus: 'AVAILABLE',
					};
					rows.push(item);
				}
				if (!item.existingMeanings.length)
					item.existingMeanings.push({
						meaningId: 'db-' + entry.target.targetId,
						englishMeanings: entry.meanings,
						registers: [],
						sourceLabels: [],
						regions: [],
						provenance: 'ACCEPTED_DICTIONARY',
					});
				item.evidenceStatus = 'AVAILABLE';
			}
		return rows;
	};
	const enrich = async (words: string[]) => {
		const text = words.join('\n');
		const known =
			(await ports.lookupKnown?.(words.flatMap((w) => w.split(/\s+/u)))) ??
			new Map<string, TokenRunWord>();

		// A known alternative cannot satisfy a different identity selected by recovery.
		for (const [form, word] of known) {
			const requiredReadings = identity
				.flatMap((b) => b.output.items.flatMap((r) => r.candidates))
				.filter((c) => c.kind === 'LEXICAL' && (c.standardForm === form || c.lemma === form));
			if (
				requiredReadings.some(
					(c) =>
						!word.entries.some(
							(e) =>
								e.target.lemma === c.lemma &&
								e.target.partOfSpeech === c.partOfSpeech &&
								e.meanings.length,
						),
				)
			)
				known.delete(form);
		}
		for (const [form, word] of known) knownRecovered.set(form, word);
		const skipForms = new Set(known.keys());
		let result = await orchestrator.prepareLexicon(
			{
				text,
				segmentationVersion: 'standalone-recovery-v1',
				passages: [{ start: 0, end: text.length }],
			},
			morphology,
			{ dictionary, vocabulary, skipForms },
		);
		for (let attempt = 0; attempt < 2 && result.clarification.counts.retryForms; attempt++) {
			ports.progress('recovered', `Retrying recovered sources (${attempt + 1}/2)`);
			evidence = mergeEvidence(evidence, result.dictionaryEvidence!);
			await new Promise((r) => setTimeout(r, 31_000));
			result = await orchestrator.prepareLexicon(
				{
					text,
					segmentationVersion: 'standalone-recovery-v1',
					passages: [{ start: 0, end: text.length }],
				},
				morphology,
				{ dictionary, vocabulary, skipForms },
			);
		}
		evidence = mergeEvidence(evidence, result.dictionaryEvidence!);
		await ports.writeCache?.(dictionary.snapshot());

		for (const word of known.values())
			result.clarification.forms.push({
				form: word.form,
				occurrenceIds: [],
				candidates: word.entries.map((e) => ({
					lemma: e.target.lemma,
					partOfSpeech: e.target.partOfSpeech,
					englishMeanings: e.meanings,
					sources: ['DICTIONARY'],
				})),
				decompositions: [],
				minimumReady: true,
				missing: [],
				reasons: [],
				failedSources: [],
			});
		return result;
	};
	if (extra.length) {
		ports.progress('recovered', 'Enriching recovered forms and lemmas');
		recovered = await enrich(extra);
	}
	const retainedMorphology = [
		...original.lexicalCandidates.candidates,
		...(recovered?.lexicalCandidates.candidates ?? []),
	];
	const mergedReport = {
		...original.clarification,
		forms: [...original.clarification.forms, ...(recovered?.clarification.forms ?? [])],
	};
	let items = hydrate(
		canonicalReviewItems(projectReviewItems(mergedReport, evidence, identity), evidence),
	);
	const recoveryByForm = new Map(
		identity.flatMap((b) =>
			b.output.items.map((r, i) => [b.input.items[i].writtenForm, r] as const),
		),
	);
	// Only target identities needed by forms with no usable reading, or recovered lexical identities.
	const required = new Set<string>();
	for (const form of original.clarification.forms) {
		const r = recoveryByForm.get(form.form);
		if (r) {
			for (const c of r.candidates)
				if (
					c.kind === 'LEXICAL' &&
					!recovered?.clarification.forms
						.find((f) => f.form === c.standardForm)
						?.decompositions.some((d) => d.components.every((p) => p.englishMeanings.length))
				)
					required.add(key(c.lemma, c.partOfSpeech));
			continue;
		}
		if (form.minimumReady) continue;
		for (const c of form.candidates) required.add(key(c.lemma, c.partOfSpeech));
		for (const d of form.decompositions)
			for (const c of d.components)
				if (!c.englishMeanings.length) required.add(key(c.lemma, c.grammar.partOfSpeech));
	}
	// Canonical verb targets inherit the requirement of a referenced written form.
	const needed = (i: LexicalReviewItem) =>
		required.has(key(i.target.lemma, i.target.partOfSpeech)) ||
		i.knownVariants.some((v) => required.has(key(v, i.target.partOfSpeech)));
	const review: Array<{ input: LexicalReviewInput; output: LexicalReviewOutput }> = [];
	for (const batch of planLexicalReview(items.filter(needed), new Set())) {
		ports.progress('lexical', `Filling essential gaps for ${batch.items.length} identities`);
		try {
			review.push({
				input: batch,
				output: validateLexicalReview(batch, await ports.lexical(batch)),
			});
		} catch {
			errors.push('LEXICAL_CALL_FAILED');
		}
	}
	const finalWords = [
		...new Set(
			review.flatMap((b) =>
				b.output.items.flatMap((r) => r.additionalLookupTargets.map((t) => t.lemma)),
			),
		),
	];
	if (finalWords.length) {
		ports.progress('final', 'Checking additional identities with ordinary providers');
		const last = await enrich(finalWords);
		mergedReport.forms.push(...last.clarification.forms);
		retainedMorphology.push(...last.lexicalCandidates.candidates);
	}
	items = hydrate(
		canonicalReviewItems(projectReviewItems(mergedReport, evidence, identity), evidence),
	);
	const aiMeanings = new Map<string, string[]>();
	const aiFlags = new Set<string>();
	for (const b of review)
		b.output.items.forEach((r, i) => {
			const t = b.input.items[i].target,
				k = key(t.lemma, t.partOfSpeech);
			if (r.flags.length) aiFlags.add(k);
			aiMeanings.set(
				k,
				r.senses.flatMap((s) => s.englishMeanings),
			);
		});
	const meaningFor = (lemma: string, pos: string) => {
		const matching = items.filter(
			(i) =>
				i.target.kind === 'LEXICAL' &&
				i.target.partOfSpeech === pos &&
				(i.target.lemma === lemma || i.knownVariants.includes(lemma)),
		);
		return [
			...new Set(
				matching.flatMap((i) => [
					...i.existingMeanings.flatMap((m) => m.englishMeanings),
					...(aiMeanings.get(key(i.target.lemma, pos)) ?? []),
				]),
			),
		];
	};
	const words: TokenRunWord[] = original.clarification.forms.map((f) => {
		const r = recoveryByForm.get(f.form);
		const candidates = r?.candidates ?? f.candidates;
		const standalone =
			r?.candidates.flatMap(
				(c) =>
					recovered?.clarification.forms.find((f) => f.form === c.standardForm)?.candidates ?? [],
			) ?? [];
		const identities = items
			.filter((i) =>
				[...candidates, ...standalone].some(
					(c) =>
						(c.lemma === i.target.lemma || i.knownVariants.includes(c.lemma)) &&
						c.partOfSpeech === i.target.partOfSpeech,
				),
			)
			.map((i) => i.target);
		const meanings = [
			...new Set(
				candidates.flatMap((c) =>
					'kind' in c && c.kind === 'PROPER_NAME' ? [] : meaningFor(c.lemma, c.partOfSpeech),
				),
			),
		];
		const sourceMeanings = candidates.some((c) =>
			items.some(
				(i) =>
					i.target.lemma === c.lemma &&
					i.target.partOfSpeech === c.partOfSpeech &&
					i.existingMeanings.length,
			),
		);
		const hasAI = candidates.some((c) => aiMeanings.get(key(c.lemma, c.partOfSpeech))?.length);
		const sourceDecompositions = [
			...f.decompositions,
			...(r?.candidates.flatMap(
				(c) =>
					recovered?.clarification.forms.find((f) => f.form === c.standardForm)?.decompositions ??
					[],
			) ?? []),
		];
		const decompositions: TokenRunWord['decompositions'] = sourceDecompositions.map((d) =>
			d.components.map((c) => ({
				lemma: c.lemma,
				partOfSpeech: c.grammar.partOfSpeech,
				englishMeanings: [
					...new Set([...c.englishMeanings, ...meaningFor(c.lemma, c.grammar.partOfSpeech)]),
				],
			})),
		);
		// Explicit multiword recovery is an ordered expansion, not a new whole-word meaning.
		for (const c of r?.candidates ?? [])
			if (c.standardForm.includes(' ')) {
				const parts = c.standardForm
					.split(/\s+/u)
					.map((part) => recovered?.clarification.forms.find((f) => f.form === part));
				if (parts.every(Boolean))
					decompositions.push(
						parts.map((part) => ({
							lemma: part!.form,
							partOfSpeech: [...new Set(part!.candidates.map((c) => c.partOfSpeech))].join(' / '),
							englishMeanings: [
								...new Set(part!.candidates.flatMap((c) => meaningFor(c.lemma, c.partOfSpeech))),
							],
						})),
					);
			}
		const composed = decompositions.some(
			(d) => d.length && d.every((c) => c.englishMeanings.length),
		);
		const entries = identities.map((target) => {
			const source =
				items
					.find((i) => i.target === target)
					?.existingMeanings.flatMap((m) => m.englishMeanings) ?? [];
			const ai = aiMeanings.get(key(target.lemma, target.partOfSpeech)) ?? [];
			return {
				target,
				role: (candidates.some(
					(c) =>
						c.lemma === target.lemma &&
						c.partOfSpeech === target.partOfSpeech &&
						(!('kind' in c) || c.kind === target.kind),
				)
					? 'MATCHED'
					: 'ALTERNATIVE') as 'MATCHED' | 'ALTERNATIVE',
				meanings: [...new Set([...source, ...ai])],
				origin: (ai.length
					? source.length
						? 'MIXED'
						: 'AI'
					: source.length
						? 'SOURCE'
						: 'NONE') as TokenRunWord['origin'],
			};
		});

		let state: TokenRunWord['state'] = 'REVIEW';
		const reasons: string[] = [];
		const isName =
			(r?.candidates.length && r.candidates.every((c) => c.kind === 'PROPER_NAME')) ||
			(identities.length && identities.every((i) => i.kind === 'PROPER_NAME'));
		const uncertain =
			r?.occurrences.some((o) => o.outcome === 'UNRESOLVED') ||
			r?.candidates.some((c) => c.relation === 'POSSIBLE_TYPO') ||
			candidates.some((c) => aiFlags.has(key(c.lemma, c.partOfSpeech)));
		if (r?.outcome === 'NON_LEXICAL') state = 'NON_LEXICAL';
		else if (uncertain) {
			reasons.push('Identity or meaning needs review');
		} else if (isName) state = 'NAME';
		else if (meanings.length || composed) state = 'READY';
		else if (
			f.failedSources.length ||
			candidates.some((c) => evidence.lookups.find((l) => l.word === c.lemma)?.state === 'FAILED')
		) {
			state = 'RETRY';
			reasons.push('Provider unavailable');
		} else reasons.push('Essential identity or English meaning unresolved');
		return {
			form: f.form,
			occurrenceIds: f.occurrenceIds,
			state,
			meanings: [...new Set(meanings)],
			standardForms: [...new Set(r?.candidates.map((c) => c.standardForm) ?? [f.form])],
			entries,
			decompositions,
			identities,
			reasons,
			origin: hasAI
				? sourceMeanings
					? 'MIXED'
					: 'AI'
				: sourceMeanings || composed
					? 'SOURCE'
					: 'NONE',
		};
	});
	const counts = {
		ready: words.filter((w) => w.state === 'READY').length,
		names: words.filter((w) => w.state === 'NAME').length,
		nonLexical: words.filter((w) => w.state === 'NON_LEXICAL').length,
		review: words.filter((w) => w.state === 'REVIEW').length,
		retry: words.filter((w) => w.state === 'RETRY').length,
	};
	const result = tokenRunResultSchema.parse({
		version: 'token-run-v1',
		state: counts.review || counts.retry || errors.length ? 'NEEDS_ATTENTION' : 'READY',
		words,
		excludedOccurrences: original.clarification.counts.excludedOccurrences,
		counts,
	});
	ports.progress(
		'complete',
		`${counts.ready} ready, ${counts.review} review, ${counts.retry} retry`,
	);
	return {
		persistence: projectDictionaryBatch(items, retainedMorphology, identity, review),
		dictionaryDecompositions: original.clarification.forms.flatMap((f) =>
			f.decompositions
				.filter((d) => d.components.length >= 2)
				.map((d) => ({
					form: f.form,
					direct: true,
					components: d.components.map((c) => ({
						lemma: c.lemma,
						partOfSpeech: c.grammar.partOfSpeech,
					})),
				})),
		),
		result,
		identity,
		review,
		errors,
		vocabulary: original.vocabularyEvidence,
		source: original.source,
	};
}
