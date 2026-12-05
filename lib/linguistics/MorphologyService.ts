import { summarizeMappingIssues } from './mapping-issues';
import { type FormMorphology } from '../contracts/morphology/form-morphology';
import { morphologyReportSchema, type MorphologyReport } from '../contracts/morphology/report';
import { toolResultSchema } from '../contracts/morphology/tool-result';
import { unimorphLookupSchema } from '../contracts/morphology/unimorph-lookup';
import { lexicalKey } from '../contracts/shared/lexical-key';
import type { PreparedSource } from '../pipelines/song/source';
import {
	emptyParadigm,
	lemmaKey,
	lookupApertium,
	lookupUnimorph,
	toolResult,
	type LemmaParadigm,
	type LemmaReference,
	type ToolResult,
	type UnimorphLookup,
} from './adapters';

export { type FormMorphology } from '../contracts/morphology/form-morphology';
export { type MorphologyReport } from '../contracts/morphology/report';

export interface MorphologyTools {
	apertium: (forms: string[]) => Promise<Map<string, ToolResult>>;
	unimorph: (lemmas: LemmaReference[], fallbackForms: string[]) => Promise<UnimorphLookup>;
}
export function createMorphologyService(path: string) {
	return new MorphologyService({
		apertium: lookupApertium,
		unimorph: (lemmas, forms) => lookupUnimorph(lemmas, forms, path),
	});
}
const references = (sources: ToolResult[]): LemmaReference[] =>
	sources.flatMap((s) =>
		s.analyses.flatMap((a) =>
			a.components.map((c) => ({ lemma: c.lemma, partOfSpeech: c.grammar.partOfSpeech })),
		),
	);
/** Independent lexical candidates only; no contextual selection or dictionary publication. */
export class MorphologyService {
	private cache = new Map<string, ToolResult[]>();
	private lemmaCache = new Map<string, LemmaParadigm>();
	private pending: Promise<void> = Promise.resolve();
	private generation = 0;
	constructor(private tools: MorphologyTools) {}
	clear() {
		this.generation++;
		this.cache.clear();
		this.lemmaCache.clear();
	}
	analyze(source: PreparedSource): Promise<MorphologyReport> {
		const generation = this.generation;
		const result = this.pending.then(() => this.run(source, generation));
		this.pending = result.then(
			() => undefined,
			() => undefined,
		);
		return result;
	}
	private async run(source: PreparedSource, generation: number): Promise<MorphologyReport> {
		const forms = new Map<string, FormMorphology>();
		for (const o of source.occurrences) {
			const key = lexicalKey(o.surface);
			const row = forms.get(key) ?? {
				form: key,
				surfaces: [],
				occurrenceIds: [],
				eligibleOccurrenceIds: [],
				state: 'DISPLAY_ONLY',
				sources: [],
				candidateCount: 0,
				lemmas: [],
				lemmaKeys: [],
			};
			if (!row.surfaces.includes(o.surface)) row.surfaces.push(o.surface);
			row.occurrenceIds.push(o.occurrenceId);
			if (!o.displayOnlyReason) {
				row.eligibleOccurrenceIds.push(o.occurrenceId);
				row.state =
					o.orthography.some((f) => f === 'APOSTROPHE' || f === 'TRAILING_HYPHEN') ||
					!/^[\p{L}\p{M}\p{N}]+$/u.test(o.surface)
						? 'REVIEW_MARKED_FORM'
						: 'UNKNOWN';
			}
			forms.set(key, row);
		}
		const eligible = [...forms.values()]
			.filter((r) => r.state === 'UNKNOWN')
			.map((r) => r.form)
			.sort();
		for (const f of eligible)
			if (this.cache.get(f)?.some((s) => s.state === 'FAILED')) this.cache.delete(f);
		for (const [key, value] of this.lemmaCache)
			if (value.state === 'FAILED') this.lemmaCache.delete(key);
		const missing = eligible.filter((f) => !this.cache.has(f));
		const requests = {
			apertiumBatches: 0,
			unimorphScans: 0,
			reusedForms: eligible.length - missing.length,
			reusedLemmas: 0,
			fallbackForms: 0,
		};
		const current = new Map<string, ToolResult[]>(
			eligible.filter((f) => this.cache.has(f)).map((f) => [f, this.cache.get(f)!]),
		);
		// Stage 1: discover all supported Apertium readings, without sentence context.
		for (let i = 0; i < missing.length; i += 40) {
			const batch = missing.slice(i, i + 40);
			requests.apertiumBatches++;
			let remote: Map<string, ToolResult>;
			try {
				remote = new Map(
					[...(await this.tools.apertium(batch))].map(([form, result]) => [
						form,
						toolResultSchema.parse(result),
					]),
				);
				if ([...remote.values()].some((r) => r.tool !== 'APERTIUM')) throw new Error('WRONG_TOOL');
				if (remote.size !== batch.length || batch.some((f) => !remote.has(f)))
					throw new Error('COVERAGE');
			} catch {
				remote = new Map(
					batch.map((f) => [
						f,
						toolResult('APERTIUM', 'FAILED', { reason: 'TOOL_UNAVAILABLE_OR_INVALID_OUTPUT' }),
					]),
				);
			}
			for (const form of batch) current.set(form, [remote.get(form)!]);
		}
		const refs = new Map(
			[...current.values()].flatMap(references).map((ref) => [lemmaKey(ref), ref]),
		);
		const paradigms = new Map(
			[...refs.keys()]
				.filter((key) => this.lemmaCache.has(key))
				.map((key) => [key, this.lemmaCache.get(key)!]),
		);
		requests.reusedLemmas = paradigms.size;
		const missingRefs = [...refs].filter(([key]) => !paradigms.has(key)).map(([, ref]) => ref);
		const fallbackForms = missing.filter((form) => !current.get(form)![0].analyses.length);
		requests.fallbackForms = fallbackForms.length;
		// Stage 2: expand lemma + POS once; reverse lookup rescues unrecognized forms.
		if (missingRefs.length || fallbackForms.length) {
			let local: UnimorphLookup;
			try {
				local = unimorphLookupSchema.parse(await this.tools.unimorph(missingRefs, fallbackForms));
				if (local.fallback.size !== fallbackForms.length) throw new Error('EXTRA_FALLBACK');
				const allowedKeys = new Set(
					[...missingRefs, ...[...local.fallback.values()].flatMap((r) => references([r]))].map(
						lemmaKey,
					),
				);
				if ([...local.paradigms.keys()].some((key) => !allowedKeys.has(key)))
					throw new Error('EXTRA_PARADIGM');
				if (
					fallbackForms.some((f) => !local.fallback.has(f)) ||
					missingRefs.some((ref) => !local.paradigms.has(lemmaKey(ref)))
				)
					throw new Error('COVERAGE');
				for (const result of local.fallback.values())
					for (const ref of references([result])) {
						if (!local.paradigms.has(lemmaKey(ref)) && !paradigms.has(lemmaKey(ref)))
							throw new Error('MISSING_FALLBACK_PARADIGM');
					}
				requests.unimorphScans = local.scans;
			} catch {
				local = {
					scans: 0,
					fallback: new Map(
						fallbackForms.map((f) => [
							f,
							toolResult('UNIMORPH', 'FAILED', { reason: 'TOOL_UNAVAILABLE_OR_INVALID_OUTPUT' }),
						]),
					),
					paradigms: new Map(
						missingRefs.map((ref) => [
							lemmaKey(ref),
							{
								...emptyParadigm(ref),
								state: 'FAILED',
								reason: 'TOOL_UNAVAILABLE_OR_INVALID_OUTPUT',
							},
						]),
					),
				};
			}
			for (const f of fallbackForms) current.get(f)!.push(local.fallback.get(f)!);
			for (const [key, p] of local.paradigms) {
				paradigms.set(key, p);
				if (generation === this.generation) {
					this.lemmaCache.set(key, p);
					if (this.lemmaCache.size > 1000)
						this.lemmaCache.delete(this.lemmaCache.keys().next().value!);
				}
			}
		}
		if (generation === this.generation)
			for (const f of missing) {
				this.cache.set(f, current.get(f)!);
				if (this.cache.size > 10000) this.cache.delete(this.cache.keys().next().value!);
			}
		for (const row of forms.values()) {
			if (!row.eligibleOccurrenceIds.length || row.state === 'REVIEW_MARKED_FORM') continue;
			row.sources = structuredClone(current.get(row.form)!);
			const analyses = row.sources.flatMap((s) => s.analyses);
			row.candidateCount = new Set(
				analyses.map((a) =>
					JSON.stringify(a.components.map((c) => ({ lemma: c.lemma, grammar: c.grammar }))),
				),
			).size;
			row.lemmas = [...new Set(analyses.flatMap((a) => a.components.map((c) => c.lemma)))];
			row.lemmaKeys = [...new Set(references(row.sources).map(lemmaKey))];
			row.state = row.candidateCount
				? 'ANALYZED'
				: row.sources.some((s) => s.state === 'FAILED')
					? 'FAILED'
					: row.sources.some((s) => s.state === 'UNSUPPORTED')
						? 'UNSUPPORTED'
						: 'UNKNOWN';
		}
		const summary: MorphologyReport['summary'] = {
			ANALYZED: 0,
			UNKNOWN: 0,
			UNSUPPORTED: 0,
			FAILED: 0,
			REVIEW_MARKED_FORM: 0,
			DISPLAY_ONLY: 0,
		};
		for (const r of forms.values()) summary[r.state]++;
		return morphologyReportSchema.parse({
			forms: [...forms.values()],
			mappingIssues: summarizeMappingIssues([...forms.values()], [...paradigms.values()]),
			paradigms: structuredClone([...paradigms.values()]),
			summary,
			requests,
			provenance: {
				apertium: 'APy public beta; model version not exposed',
				unimorph: 'b9655efb0e5ce0f99809badaa7f4e93017ab8430',
				mappingVersion: 'spanish-morph-v2',
				analyzedAt: new Date().toISOString(),
			},
		});
	}
}
