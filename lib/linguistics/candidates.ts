import {z} from 'zod';
import {grammarSchema, lexicalKey} from '../contracts/domain';
import {sourceEvidenceSchema} from '../contracts/dictionary-contracts';
import {morphologyReportSchema, type ToolAnalysis} from '../contracts/morphology-contracts';

// Conservative single-word import boundary. Native compound/derivation markers need their own mapping.
const spelling = z.string().max(200).regex(/^[\p{L}\p{M}\p{N}]+(?:[-'’][\p{L}\p{M}\p{N}]+)*$/u);
const evidenceSchema = sourceEvidenceSchema.omit({id: true, recordKey: true}).extend({
	kind: z.literal('PROGRAMMATIC'), sourceName: z.enum(['APERTIUM', 'UNIMORPH']),
});
export const morphologyCandidateSchema = z.object({
	state: z.literal('CANDIDATE'), language: z.literal('es'), lemma: spelling, spelling,
	grammar: grammarSchema, evidence: z.array(evidenceSchema).min(1),
}).strict();
export type MorphologyCandidate = z.infer<typeof morphologyCandidateSchema>;
export const morphologyCandidatesSchema = z.object({
	// A source listing is not proof of complete or linguistically verified coverage.
	coverage: z.literal('PARTIAL'), candidates: z.array(morphologyCandidateSchema),
	excluded: z.object({unmappedReadings: z.number().int().nonnegative(), multiComponentReadings: z.number().int().nonnegative(),
		unmappedFeatures: z.number().int().nonnegative(), nonLexicalLabels: z.number().int().nonnegative()}).strict(),
}).strict();
export type MorphologyCandidates = z.infer<typeof morphologyCandidatesSchema>;

/** Explicit allowlist; never spread provider objects into a persistence payload.
 * Application-assigned IDs and acceptance are still required by dictionaryWriteSchema.
 * No source ordering, occurrences, native payloads or song association survive this projection.
 */
export function projectMorphologyCandidates(input: unknown): MorphologyCandidates {
	const report = morphologyReportSchema.parse(input);
	const rows = new Map<string, MorphologyCandidate>();
	const excluded = {unmappedReadings: 0, multiComponentReadings: 0, unmappedFeatures: 0, nonLexicalLabels: 0};
	const add = (form: string, a: ToolAnalysis, tool: 'APERTIUM' | 'UNIMORPH', sourceVersion: string, retrievedAt: string) => {
		if (a.components.length !== 1) {excluded.multiComponentReadings++; return;}
		const c = a.components[0];
		if (c.unmappedTags.length) {excluded.unmappedFeatures++; return;}
		if (!spelling.safeParse(form).success || !spelling.safeParse(c.lemma).success) {excluded.nonLexicalLabels++; return;}
		const lemma = c.lemma.normalize('NFC'), written = form.normalize('NFC');
		const key = JSON.stringify([lexicalKey(lemma), lexicalKey(written), c.grammar]);
		const evidence = evidenceSchema.parse({kind: 'PROGRAMMATIC', sourceName: tool, sourceVersion,
			adapterVersion: report.provenance.mappingVersion, retrievedAt});
		const existing = rows.get(key);
		if (existing) {
			if (!existing.evidence.some(e => e.sourceName === tool && e.sourceVersion === sourceVersion && e.adapterVersion === evidence.adapterVersion)) existing.evidence.push(evidence);
		} else rows.set(key, {state: 'CANDIDATE', language: 'es', lemma, spelling: written, grammar: c.grammar, evidence: [evidence]});
	};
	for (const f of report.forms) for (const s of f.sources) {
		excluded.unmappedReadings += s.unmappedAnalyses.length;
		for (const a of s.analyses) add(f.form, a, s.tool, s.version, s.retrievedAt);
	}
	for (const p of report.paradigms) for (const f of p.forms) {
		excluded.unmappedReadings += f.unmappedAnalyses.length;
		for (const a of f.analyses) add(f.form, a, p.tool, p.version, p.retrievedAt);
	}
	return morphologyCandidatesSchema.parse({coverage: 'PARTIAL', candidates: [...rows.entries()].sort(([a], [b]) => a.localeCompare(b, 'es')).map(([, row]) => row), excluded});
}
