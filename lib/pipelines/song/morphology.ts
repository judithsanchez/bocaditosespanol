import { morphologyReportSchema } from '../../contracts/morphology/report';
import { lexicalKey } from '../../contracts/shared/lexical-key';
import { projectMorphologyCandidates } from '../../linguistics/candidates';
import { checkCancellation, SongProcessingError } from './errors';
import type { PreparedSource } from './source';

/** The coordinator depends on a port, never APy, files, AI or a database. */
export interface MorphologyAnalyzer {
	analyze(source: PreparedSource): Promise<unknown>;
}
export async function analyzeMorphology(
	source: PreparedSource,
	analyzer: MorphologyAnalyzer,
	signal?: AbortSignal,
) {
	checkCancellation(signal);
	// Protect the authoritative source from adapters that mutate their input.
	let raw: unknown;
	try {
		raw = await analyzer.analyze(structuredClone(source));
	} catch {
		checkCancellation(signal);
		throw new SongProcessingError('INVALID_ANALYSIS');
	}
	checkCancellation(signal);
	try {
		const report = morphologyReportSchema.parse(raw);
		const occurrences = new Map(source.occurrences.map((o) => [o.occurrenceId, o]));
		const seen = new Set<string>();
		for (const f of report.forms) {
			const surfaces = new Set<string>();
			for (const id of f.occurrenceIds) {
				const o = occurrences.get(id);
				if (
					!o ||
					lexicalKey(o.surface) !== f.form ||
					f.eligibleOccurrenceIds.includes(id) !== !o.displayOnlyReason
				)
					throw new Error('COVERAGE');
				const marked =
					o.orthography.some((flag) => flag === 'APOSTROPHE' || flag === 'TRAILING_HYPHEN') ||
					!/^[\p{L}\p{M}\p{N}]+$/u.test(o.surface);
				if (!o.displayOnlyReason && marked !== (f.state === 'REVIEW_MARKED_FORM'))
					throw new Error('MARKED_FORM');
				seen.add(id);
				surfaces.add(o.surface);
			}
			if (f.surfaces.length !== surfaces.size || f.surfaces.some((s) => !surfaces.has(s)))
				throw new Error('SURFACES');
		}
		if (seen.size !== occurrences.size) throw new Error('COVERAGE');
		return { report, lexicalCandidates: projectMorphologyCandidates(report) };
	} catch {
		throw new SongProcessingError('INVALID_ANALYSIS');
	}
}
