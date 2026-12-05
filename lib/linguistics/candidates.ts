import { morphologyReportSchema } from '../contracts/morphology/report';
import { type ToolAnalysis } from '../contracts/morphology/tool-analysis';
import { lexicalKey } from '../contracts/shared/lexical-key';

import { type MorphologyCandidate } from '../contracts/morphology/candidate';
import { evidenceSchema } from '../contracts/morphology/candidate-evidence';
import { spelling } from '../contracts/morphology/candidate-spelling';
import {
	morphologyCandidatesSchema,
	type MorphologyCandidates,
} from '../contracts/morphology/candidates';
export {
	morphologyCandidateSchema,
	type MorphologyCandidate,
} from '../contracts/morphology/candidate';
export {
	morphologyCandidatesSchema,
	type MorphologyCandidates,
} from '../contracts/morphology/candidates';

/** Explicit allowlist; never spread provider objects into a persistence payload.
 * Application-assigned IDs and acceptance are still required by dictionaryWriteSchema.
 * No source ordering, occurrences, native payloads or song association survive this projection.
 */
export function projectMorphologyCandidates(input: unknown): MorphologyCandidates {
	const report = morphologyReportSchema.parse(input);
	const rows = new Map<string, MorphologyCandidate>();
	const excluded = {
		unmappedReadings: 0,
		multiComponentReadings: 0,
		unmappedFeatures: 0,
		nonLexicalLabels: 0,
	};
	const add = (
		form: string,
		a: ToolAnalysis,
		tool: 'APERTIUM' | 'UNIMORPH',
		sourceVersion: string,
		retrievedAt: string,
	) => {
		if (
			a.components.length !== 1 ||
			a.components.some(
				(c) => c.grammar.partOfSpeech === 'VERB' && c.grammar.attachedPronouns.length > 0,
			)
		) {
			excluded.multiComponentReadings++;
			return;
		}
		const c = a.components[0];
		if (c.unmappedTags.length) {
			excluded.unmappedFeatures++;
			return;
		}
		if (!spelling.safeParse(form).success || !spelling.safeParse(c.lemma).success) {
			excluded.nonLexicalLabels++;
			return;
		}
		const lemma = lexicalKey(c.lemma),
			written = lexicalKey(form);
		const key = JSON.stringify([lexicalKey(lemma), lexicalKey(written), c.grammar]);
		const evidence = evidenceSchema.parse({
			kind: 'PROGRAMMATIC',
			sourceName: tool,
			sourceVersion,
			adapterVersion: report.provenance.mappingVersion,
			retrievedAt,
		});
		const existing = rows.get(key);
		if (existing) {
			if (
				!existing.evidence.some(
					(e) =>
						e.sourceName === tool &&
						e.sourceVersion === sourceVersion &&
						e.adapterVersion === evidence.adapterVersion,
				)
			)
				existing.evidence.push(evidence);
		} else
			rows.set(key, {
				state: 'CANDIDATE',
				language: 'es',
				lemma,
				spelling: written,
				grammar: c.grammar,
				evidence: [evidence],
			});
	};
	for (const f of report.forms)
		for (const s of f.sources) {
			excluded.unmappedReadings += s.unmappedAnalyses.length;
			for (const a of s.analyses) add(f.form, a, s.tool, s.version, s.retrievedAt);
		}
	for (const p of report.paradigms)
		for (const f of p.forms) {
			excluded.unmappedReadings += f.unmappedAnalyses.length;
			for (const a of f.analyses) add(f.form, a, p.tool, p.version, p.retrievedAt);
		}
	return morphologyCandidatesSchema.parse({
		coverage: 'PARTIAL',
		candidates: [...rows.entries()]
			.sort(([a], [b]) => a.localeCompare(b, 'es'))
			.map(([, row]) => row),
		excluded,
	});
}
