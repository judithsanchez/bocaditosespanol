import { dictionaryEvidenceSchema } from '../../contracts/providers/kaikki/report';
import { type MorphologyReport } from '../../contracts/morphology/report';
import { checkCancellation, SongProcessingError } from './errors';
import type { PreparedSource } from './source';

/** Receives independent lexical strings only, never lyrics, occurrence IDs or sentence context. */
export interface DictionaryEnricher {
	analyze(words: string[]): Promise<unknown>;
}

/** Collect exact standalone lookups only; no source text, IDs or order are sent externally. */
export function dictionarySeeds(
	source: PreparedSource,
	morphology: MorphologyReport | null,
): string[] {
	return [
		...new Set([
			...source.occurrences
				.filter((o) => !o.displayOnlyReason)
				.map((o) => o.surface.normalize('NFC').toLocaleLowerCase('es')),
			...(morphology?.forms.flatMap((f) =>
				f.sources.flatMap((s) =>
					s.analyses.flatMap((a) =>
						a.components.map((c) => c.lemma.normalize('NFC').toLocaleLowerCase('es')),
					),
				),
			) ?? []),
			...(morphology?.paradigms.map((p) => p.lemma.normalize('NFC')) ?? []),
		]),
	].sort((a, b) => a.localeCompare(b, 'es'));
}

export async function enrichDictionary(
	source: PreparedSource,
	morphology: MorphologyReport,
	provider: DictionaryEnricher,
	signal?: AbortSignal,
) {
	checkCancellation(signal);
	const seeds = dictionarySeeds(source, morphology);
	let raw: unknown;
	try {
		raw = await provider.analyze([...seeds]);
	} catch {
		checkCancellation(signal);
		throw new SongProcessingError('INVALID_ANALYSIS');
	}
	checkCancellation(signal);
	try {
		const evidence = dictionaryEvidenceSchema.parse(raw);
		const returned = new Set(evidence.seedWords);
		if (
			returned.size !== seeds.length ||
			evidence.seedWords.length !== seeds.length ||
			seeds.some((s) => !returned.has(s))
		)
			throw new Error('FOREIGN_SEEDS');
		const lookedUp = new Set(evidence.lookups.map((l) => l.word));
		const omitted = new Set(evidence.unqueriedSeedWords);
		if (
			lookedUp.size !== evidence.lookups.length ||
			omitted.size !== evidence.unqueriedSeedWords.length ||
			evidence.unqueriedSeedWords.some((s) => !returned.has(s) || lookedUp.has(s)) ||
			seeds.some((s) => !lookedUp.has(s) && !omitted.has(s))
		)
			throw new Error('COVERAGE');
		return evidence;
	} catch {
		throw new SongProcessingError('INVALID_ANALYSIS');
	}
}
