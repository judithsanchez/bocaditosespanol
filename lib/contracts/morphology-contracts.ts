// Transient provider evidence. These schemas are deliberately separate from dictionary writes.
import {z} from 'zod';
import {count, grammarSchema, lexicalKey, partOfSpeechSchema, version} from './domain';

const nonempty = z.string().min(1).refine(s => s.trim().length > 0, 'Empty value');
const strings = z.array(nonempty).refine(xs => new Set(xs).size === xs.length, 'Duplicate values');
export const lemmaReferenceSchema = z.object({lemma: nonempty, partOfSpeech: partOfSpeechSchema}).strict();
export type LemmaReference = z.infer<typeof lemmaReferenceSchema>;
export const lemmaKey = (ref: LemmaReference) => JSON.stringify([lexicalKey(ref.lemma), ref.partOfSpeech]);
export const morphComponentSchema = z.object({
	lemma: nonempty, grammar: grammarSchema, nativeTags: z.array(nonempty), unmappedTags: z.array(nonempty),
}).strict().refine(c => c.unmappedTags.every(t => c.nativeTags.includes(t)), 'Unmapped tags must belong to the source');
export const toolAnalysisSchema = z.object({components: z.array(morphComponentSchema).min(1), native: nonempty}).strict();
export const toolResultSchema = z.object({
	tool: z.enum(['APERTIUM', 'UNIMORPH']), version: nonempty, retrievedAt: z.string().datetime(),
	state: z.enum(['ANALYZED', 'UNKNOWN', 'UNSUPPORTED', 'FAILED']),
	analyses: z.array(toolAnalysisSchema), unmappedAnalyses: z.array(nonempty),
	reason: nonempty.optional(), ignoredDatasetRows: count.optional(),
}).strict().superRefine((v, ctx) => {
	if ((v.state === 'ANALYZED') !== (v.analyses.length > 0)) ctx.addIssue({code: 'custom', message: 'Analysis state mismatch'});
	if (v.state === 'UNSUPPORTED' && !v.unmappedAnalyses.length) ctx.addIssue({code: 'custom', message: 'Unsupported result needs native evidence'});
	if (['UNKNOWN', 'FAILED'].includes(v.state) && v.unmappedAnalyses.length) ctx.addIssue({code: 'custom', message: 'Unexpected native readings'});
});
export const paradigmFormSchema = z.object({
	form: nonempty, analyses: z.array(toolAnalysisSchema), unmappedAnalyses: z.array(nonempty),
}).strict().refine(v => v.analyses.length + v.unmappedAnalyses.length > 0, 'Form has no evidence');
export const lemmaParadigmSchema = lemmaReferenceSchema.extend({
	key: nonempty, tool: z.literal('UNIMORPH'), version: nonempty, retrievedAt: z.string().datetime(),
	state: z.enum(['AVAILABLE', 'MISSING', 'UNSUPPORTED_POS', 'FAILED']),
	forms: z.array(paradigmFormSchema), ignoredDatasetRows: count, reason: nonempty.optional(),
}).strict().superRefine((v, ctx) => {
	const invalid = (message: string) => ctx.addIssue({code: 'custom', message});
	if (v.key !== lemmaKey(v)) invalid('Lemma key mismatch');
	if ((v.state === 'AVAILABLE') !== (v.forms.length > 0)) invalid('Paradigm state mismatch');
	if (new Set(v.forms.map(f => f.form)).size !== v.forms.length) invalid('Duplicate forms');
	for (const f of v.forms) for (const a of f.analyses) {
		if (a.components.length !== 1 || a.components.some(c => lexicalKey(c.lemma) !== lexicalKey(v.lemma) || c.grammar.partOfSpeech !== v.partOfSpeech)) invalid('Foreign paradigm analysis');
	}
});
export const unimorphLookupSchema = z.object({
	fallback: z.map(nonempty, toolResultSchema), paradigms: z.map(nonempty, lemmaParadigmSchema), scans: count,
}).strict().superRefine((v, ctx) => {
	if ([...v.fallback.values()].some(s => s.tool !== 'UNIMORPH') || [...v.paradigms].some(([key, p]) => key !== p.key)) {
		ctx.addIssue({code: 'custom', message: 'Wrong tool or paradigm map key'});
	}
});
export const formMorphologySchema = z.object({
	form: nonempty, surfaces: strings, occurrenceIds: strings, eligibleOccurrenceIds: strings,
	state: z.enum(['ANALYZED', 'UNKNOWN', 'UNSUPPORTED', 'FAILED', 'REVIEW_MARKED_FORM', 'DISPLAY_ONLY']),
	sources: z.array(toolResultSchema), candidateCount: count, lemmas: strings, lemmaKeys: strings,
}).strict().superRefine((v, ctx) => {
	const invalid = (message: string) => ctx.addIssue({code: 'custom', message});
	const analyses = v.sources.flatMap(s => s.analyses);
	const keys = new Set(analyses.flatMap(a => a.components.map(c => lemmaKey({lemma: c.lemma, partOfSpeech: c.grammar.partOfSpeech}))));
	const lemmas = new Set(analyses.flatMap(a => a.components.map(c => c.lemma)));
	const candidates = new Set(analyses.map(a => JSON.stringify(a.components.map(c => ({lemma: c.lemma, grammar: c.grammar})))));
	if (!v.occurrenceIds.length || !v.surfaces.length || v.surfaces.some(s => lexicalKey(s) !== v.form)) invalid('Form identity mismatch');
	if (v.eligibleOccurrenceIds.some(id => !v.occurrenceIds.includes(id))) invalid('Foreign eligible occurrence');
	if (v.candidateCount !== candidates.size || v.lemmaKeys.length !== keys.size || v.lemmaKeys.some(k => !keys.has(k)) || v.lemmas.length !== lemmas.size || v.lemmas.some(l => !lemmas.has(l))) invalid('Candidate summary mismatch');
	if (new Set(v.sources.map(s => s.tool)).size !== v.sources.length) invalid('Duplicate tool results');
	if (v.state === 'DISPLAY_ONLY' || v.state === 'REVIEW_MARKED_FORM') {
		if (v.sources.length || (v.state === 'DISPLAY_ONLY') !== (v.eligibleOccurrenceIds.length === 0)) invalid('Skipped form was analyzed');
	} else {
		const expected = candidates.size ? 'ANALYZED' : v.sources.some(s => s.state === 'FAILED') ? 'FAILED' : v.sources.some(s => s.state === 'UNSUPPORTED') ? 'UNSUPPORTED' : 'UNKNOWN';
		if (!v.eligibleOccurrenceIds.length || !v.sources.length || v.state !== expected) invalid('Observed state mismatch');
	}
});
export const morphologyReportSchema = z.object({
	forms: z.array(formMorphologySchema), paradigms: z.array(lemmaParadigmSchema),
	summary: z.object({ANALYZED: count, UNKNOWN: count, UNSUPPORTED: count, FAILED: count, REVIEW_MARKED_FORM: count, DISPLAY_ONLY: count}).strict(),
	provenance: z.object({apertium: nonempty, unimorph: nonempty, mappingVersion: version, analyzedAt: z.string().datetime()}).strict(),
	requests: z.object({apertiumBatches: count, unimorphScans: count, reusedForms: count, reusedLemmas: count, fallbackForms: count}).strict(),
}).strict().superRefine((v, ctx) => {
	const invalid = (message: string) => ctx.addIssue({code: 'custom', message});
	const keys = new Set(v.forms.flatMap(f => f.lemmaKeys));
	if (new Set(v.forms.map(f => f.form)).size !== v.forms.length) invalid('Duplicate observed forms');
	if (new Set(v.paradigms.map(p => p.key)).size !== v.paradigms.length || keys.size !== v.paradigms.length || v.paradigms.some(p => !keys.has(p.key))) invalid('Paradigm coverage mismatch');
	const occurrences = v.forms.flatMap(f => f.occurrenceIds);
	if (new Set(occurrences).size !== occurrences.length) invalid('Duplicate occurrences');
	for (const [state, total] of Object.entries(v.summary)) if (v.forms.filter(f => f.state === state).length !== total) invalid('Report summary mismatch');
});
export type MorphComponent = z.infer<typeof morphComponentSchema>;
export type ToolAnalysis = z.infer<typeof toolAnalysisSchema>;
export type ToolResult = z.infer<typeof toolResultSchema>;
export type ParadigmForm = z.infer<typeof paradigmFormSchema>;
export type LemmaParadigm = z.infer<typeof lemmaParadigmSchema>;
export type UnimorphLookup = z.infer<typeof unimorphLookupSchema>;
export type FormMorphology = z.infer<typeof formMorphologySchema>;
export type MorphologyReport = z.infer<typeof morphologyReportSchema>;
