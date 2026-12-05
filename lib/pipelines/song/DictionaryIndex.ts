import { z } from 'zod';
import { dictionaryWriteSchema, type DictionaryWrite } from '../../contracts/dictionary/write';
import { lexicalKey } from '../../contracts/shared/lexical-key';
import { version } from '../../contracts/shared/version';
import { parse, requireCondition } from './errors';
import type { PreparedOccurrence } from './source';

export interface LexicalMatch {
	entryIds: string[];
	analysisIds: string[];
}
export interface DictionaryWork {
	entryId: string;
	stages: Array<'MEANINGS' | 'USAGE' | 'ENGLISH_COMPARISONS'>;
}
/** Explicit snapshot; no hidden database/network dependency or write-through cache. */
export class DictionaryIndex {
	readonly revision: string;
	private readonly entries = new Map<string, DictionaryWrite>();
	private readonly spellings = new Map<
		string,
		{ entryIds: Set<string>; analysisIds: Set<string> }
	>();
	constructor(input: unknown, revision: string) {
		this.revision = parse(version, revision);
		const entries = parse(z.array(dictionaryWriteSchema), input, 'INVALID_DICTIONARY')
			.filter((e) => e.identity.state === 'ACCEPTED')
			.map((e) => ({ ...e, senses: e.senses.filter((s) => s.state === 'ACCEPTED') }));
		const identities = new Set<string>(),
			analyses = new Set<string>(),
			forms = new Map<string, string>();
		const formKeys = new Map<string, string>();
		const childIds = {
			senses: new Set<string>(),
			variants: new Set<string>(),
			formations: new Set<string>(),
			revisions: new Set<string>(),
		};
		for (const entry of entries) {
			const identity = JSON.stringify([
				lexicalKey(entry.identity.lemma),
				entry.identity.partOfSpeech,
				entry.identity.homographIndex,
			]);
			requireCondition(
				!this.entries.has(entry.identity.id) && !identities.has(identity),
				'INVALID_DICTIONARY',
			);
			identities.add(identity);
			this.entries.set(entry.identity.id, entry);
			for (const kind of ['senses', 'variants', 'formations'] as const) {
				for (const row of entry[kind]) {
					requireCondition(!childIds[kind].has(row.id), 'INVALID_DICTIONARY');
					childIds[kind].add(row.id);
				}
			}
			if (entry.morphology) {
				requireCondition(!childIds.revisions.has(entry.morphology.id), 'INVALID_DICTIONARY');
				childIds.revisions.add(entry.morphology.id);
			}
			this.add(entry.identity.lemma, entry.identity.id);
			const localForms = new Map(entry.forms.map((f) => [f.id, f.spelling]));
			for (const form of entry.forms) {
				const key = lexicalKey(form.spelling);
				requireCondition(!forms.has(form.id) || forms.get(form.id) === key, 'INVALID_DICTIONARY');
				requireCondition(!formKeys.has(key) || formKeys.get(key) === form.id, 'INVALID_DICTIONARY');
				forms.set(form.id, key);
				formKeys.set(key, form.id);
			}
			for (const analysis of entry.analyses) {
				requireCondition(!analyses.has(analysis.id), 'INVALID_DICTIONARY');
				analyses.add(analysis.id);
				this.add(localForms.get(analysis.formId)!, entry.identity.id, analysis.id);
			}
			for (const formation of entry.formations.filter((f) => f.state === 'ACCEPTED')) {
				this.add(localForms.get(formation.formId)!, entry.identity.id);
			}
			for (const variant of entry.variants.filter((v) => v.state === 'ACCEPTED')) {
				this.add(
					localForms.get(variant.formId)!,
					entry.identity.id,
					variant.targetAnalysisId ?? undefined,
				);
			}
		}
	}
	private add(spelling: string, entryId: string, analysisId?: string): void {
		const key = lexicalKey(spelling);
		const row = this.spellings.get(key) ?? {
			entryIds: new Set<string>(),
			analysisIds: new Set<string>(),
		};
		row.entryIds.add(entryId);
		if (analysisId) row.analysisIds.add(analysisId);
		this.spellings.set(key, row);
	}
	lookup(surface: string): LexicalMatch {
		const row = this.spellings.get(lexicalKey(surface));
		return { entryIds: [...(row?.entryIds ?? [])], analysisIds: [...(row?.analysisIds ?? [])] };
	}
	lookupOccurrence(occurrence: PreparedOccurrence): LexicalMatch {
		return occurrence.displayOnlyReason
			? { entryIds: [], analysisIds: [] }
			: this.lookup(occurrence.surface);
	}
	snapshot(entryIds: Iterable<string>): DictionaryWrite[] {
		return [...new Set(entryIds)].map((id) => {
			const entry = this.entries.get(id);
			requireCondition(entry, 'INVALID_DICTIONARY');
			return structuredClone(entry);
		});
	}
	plan(occurrences: PreparedOccurrence[]) {
		const referenced = new Set<string>();
		const unresolved = new Map<string, { surface: string; occurrenceIds: string[] }>();
		const resolutions = occurrences.map((o) => {
			const match = this.lookupOccurrence(o);
			match.entryIds.forEach((id) => referenced.add(id));
			if (!match.entryIds.length && !o.displayOnlyReason) {
				const key = lexicalKey(o.surface),
					row = unresolved.get(key) ?? { surface: o.surface, occurrenceIds: [] };
				row.occurrenceIds.push(o.occurrenceId);
				unresolved.set(key, row);
			}
			return {
				occurrenceId: o.occurrenceId,
				state: o.displayOnlyReason
					? ('UNSUPPORTED' as const)
					: match.entryIds.length
						? ('SUPPORTED' as const)
						: ('PENDING' as const),
				entryIds: match.entryIds,
			};
		});
		const lexical: DictionaryWork[] = [],
			morphology: string[] = [];
		for (const id of referenced) {
			const entry = this.entries.get(id)!;
			const stages = entry.enrichment
				.filter((e) => e.state === 'PENDING' || e.state === 'FAILED')
				.map((e) => e.stage);
			if (stages.includes('MORPHOLOGY')) morphology.push(id);
			const missing = stages.filter(
				(s): s is DictionaryWork['stages'][number] => s !== 'MORPHOLOGY',
			);
			if (missing.length) lexical.push({ entryId: id, stages: missing });
		}
		return {
			resolutions,
			lexical,
			morphology,
			unresolved: [...unresolved.values()],
			dictionary: this.snapshot(referenced),
		};
	}
}
