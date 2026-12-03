// Source-free write/response contracts. IDs, keys, timestamps and acceptance come from the application.
import { z } from "zod";
import {
  id, text, count, version, uniqueIds, partOfSpeechSchema, grammarSchema,
  lexicalPropertiesSchema, completionStateSchema, enrichmentStageSchema,
  sourceKindSchema, coverageStateSchema, decisionStateSchema, assessmentSchema,
  registerCodeSchema, geographicScopeSchema, regionKindSchema, variantKindSchema,
  formationKindSchema, entryRelationKindSchema,
} from "./domain";

// Refinements may run after a child string fails min-length validation. Do not
// throw from a nested parse: safeParse must return ordinary validation issues.
const comparisonKey = (value: string) => value.trim().normalize("NFC").toLocaleLowerCase("es");
const evidenceIds = uniqueIds.refine(ids => ids.length > 0, "Evidence required");
export const sourceEvidenceSchema = z.object({
  id, kind: sourceKindSchema, sourceName: text, sourceVersion: text.nullable(),
  adapterVersion: version, retrievedAt: z.string().datetime(),
  recordKey: z.string().regex(/^[\p{L}\p{N}._:-]{1,200}$/u).nullable(),
}).strict();
export const regionSchema = z.object({ id, code: version, name: text, kind: regionKindSchema }).strict();
export const entryIdentitySchema = z.object({
  id, language: z.literal("es"), lemma: text, partOfSpeech: partOfSpeechSchema, homographIndex: count,
}).strict();
export const writtenFormSchema = z.object({ id, language: z.literal("es"), spelling: text }).strict();

export const usageSchema = z.object({
  id, geographicScope: geographicScopeSchema, regionIds: uniqueIds,
  registers: z.array(registerCodeSchema).refine(xs => new Set(xs).size === xs.length, "Duplicate registers"),
  slang: assessmentSchema, evidenceIds,
}).strict().superRefine((v, ctx) => {
  if ((v.geographicScope === "REGIONAL") !== (v.regionIds.length > 0)) {
    ctx.addIssue({ code: "custom", message: "Only regional claims require one or more regions" });
  }
  if (v.registers.includes("SLANG") && v.slang !== "YES") {
    ctx.addIssue({ code: "custom", message: "SLANG register requires an affirmative slang assessment" });
  }
});
export const englishComparisonSchema = z.object({
  id, englishWord: text, cognate: assessmentSchema, falseFriend: assessmentSchema, evidenceIds,
}).strict();
export const senseSchema = z.object({
  id, entryId: id, displayOrder: count, lexicalProperties: lexicalPropertiesSchema,
  englishTranslations: z.array(text).min(1).refine(xs => new Set(xs.map(comparisonKey)).size === xs.length, "Duplicate translations"),
  usage: z.array(usageSchema), comparisons: z.array(englishComparisonSchema), evidenceIds,
}).strict();
export const formAnalysisSchema = z.object({
  id, entryId: id, formId: id, revisionId: id, grammar: grammarSchema,
  varietyIds: uniqueIds, evidenceIds,
}).strict();
export const morphologyRevisionSchema = z.object({
  id, entryId: id, coverage: coverageStateSchema, importedAnalysisCount: count,
  schemaVersion: z.literal("lexical-v1"), importedAt: z.string().datetime(), evidenceIds,
}).strict();
export const enrichmentSchema = z.object({
  stage: enrichmentStageSchema, state: completionStateSchema,
  completedAt: z.string().datetime().nullable(), evidenceIds: uniqueIds,
}).strict().superRefine((v, ctx) => {
  const terminalAnalysis = ["COMPLETE", "UNRESOLVED", "UNSUPPORTED"].includes(v.state);
  if (terminalAnalysis !== (v.completedAt !== null)) {
    ctx.addIssue({ code: "custom", message: "Only completed analysis has a completion timestamp" });
  }
  if (terminalAnalysis && !v.evidenceIds.length) ctx.addIssue({ code: "custom", message: "Analysis requires evidence" });
});
export const variantSchema = z.object({
  id, formId: id, entryId: id, targetAnalysisId: id.nullable(), targetFormationId: id.nullable(),
  kind: variantKindSchema, state: decisionStateSchema, senseIds: uniqueIds, evidenceIds,
}).strict().refine(v => Number(v.targetAnalysisId !== null) + Number(v.targetFormationId !== null) === 1, "A variant needs exactly one analysis or formation target");
export const formationSchema = z.object({
  id, formId: id, entryId: id, kind: formationKindSchema, state: decisionStateSchema,
  grammar: grammarSchema, senseIds: uniqueIds, evidenceIds,
}).strict();
export const entryRelationSchema = z.object({
  sourceEntryId: id, targetEntryId: id, kind: entryRelationKindSchema,
  state: decisionStateSchema, evidenceIds,
}).strict().refine(v => v.sourceEntryId !== v.targetEntryId, "An entry relation cannot point to itself");

// Full current entry snapshot, not an arbitrary patch. A transaction resolves shared forms/evidence first.
// Referenced external entries, regions and evidence must also be checked against the database.
export const dictionaryWriteSchema = z.object({
  identity: entryIdentitySchema, morphology: morphologyRevisionSchema.nullable(),
  senses: z.array(senseSchema), forms: z.array(writtenFormSchema), analyses: z.array(formAnalysisSchema),
  variants: z.array(variantSchema), formations: z.array(formationSchema),
  enrichment: z.array(enrichmentSchema),
}).strict().superRefine((v, ctx) => {
  const invalid = (message: string) => ctx.addIssue({ code: "custom", message });
  const entryId = v.identity.id;
  const senses = new Set(v.senses.map(s => s.id));
  const forms = new Set(v.forms.map(f => f.id));
  const analyses = new Map(v.analyses.map(a => [a.id, a]));
  for (const [label, rows] of Object.entries({ senses: v.senses, forms: v.forms, analyses: v.analyses, variants: v.variants, formations: v.formations })) {
    if (new Set(rows.map(r => r.id)).size !== rows.length) invalid(`Duplicate ${label} IDs`);
  }
  if (new Set(v.forms.map(f => comparisonKey(f.spelling))).size !== v.forms.length) invalid("Duplicate written form keys");
  if (new Set(v.senses.map(s => s.displayOrder)).size !== v.senses.length) invalid("Duplicate sense display order");
  if (v.morphology && v.morphology.entryId !== entryId) invalid("Morphology belongs to another entry");
  if ((v.morphology?.importedAnalysisCount ?? 0) !== v.analyses.length) invalid("Imported analysis count mismatch");
  if (v.morphology?.coverage === "UNSUPPORTED" && v.analyses.length) invalid("Unsupported morphology cannot claim imported analyses");
  if (v.morphology?.coverage === "COMPLETE_FOR_SOURCE" && !v.analyses.length) invalid("Complete morphology requires supported analyses");
  const rows = [...v.senses, ...v.analyses, ...v.variants, ...v.formations];
  if (rows.some(r => r.entryId !== entryId)) invalid("Child belongs to another entry");
  for (const a of v.analyses) {
    if (!forms.has(a.formId) || a.revisionId !== v.morphology?.id) invalid("Unknown form or mismatched revision");
    if (a.grammar.partOfSpeech !== v.identity.partOfSpeech) invalid("Analysis POS differs from entry identity");
  }
  for (const r of [...v.variants, ...v.formations]) {
    if (!forms.has(r.formId) || r.senseIds.some(s => !senses.has(s))) invalid("Unknown form or foreign sense");
  }
  for (const r of v.variants) {
    const target = r.targetAnalysisId ? analyses.get(r.targetAnalysisId) : v.formations.find(f => f.id === r.targetFormationId);
    if (!target) invalid("Variant target is absent");
    if (target?.formId === r.formId) invalid("Variant cannot point to itself");
    if (target && "state" in target && r.state === "ACCEPTED" && target.state !== "ACCEPTED") invalid("Accepted variant requires an accepted formation target");
  }
  if (v.formations.some(f => f.grammar.partOfSpeech !== v.identity.partOfSpeech)) invalid("A POS-changing derivation needs a separate entry");
  if (v.senses.some(s => v.identity.partOfSpeech !== "VERB" && s.lexicalProperties.verbClass.state !== "NOT_APPLICABLE")) {
    invalid("Nonverb senses have no verb class");
  }
  const stages = new Map(v.enrichment.map(e => [e.stage, e]));
  if (stages.size !== v.enrichment.length || stages.size !== enrichmentStageSchema.options.length) invalid("Each enrichment stage needs exactly one status");
  if (stages.get("MEANINGS")?.state === "COMPLETE" && !v.senses.length) invalid("Complete meanings require at least one sense");
  if (stages.get("MORPHOLOGY")?.state === "COMPLETE" && v.morphology?.coverage !== "COMPLETE_FOR_SOURCE") invalid("Incomplete morphology cannot claim COMPLETE");
  if (stages.get("USAGE")?.state === "COMPLETE" && v.senses.some(s => !s.usage.length || s.usage.some(u => u.slang === "UNKNOWN"))) {
    invalid("Complete usage requires a slang assessment per sense");
  }
  // Zero comparisons is legitimate after analysis; lack of a plausible English pair is not a false-friend NO.
  if (stages.get("ENGLISH_COMPARISONS")?.state === "COMPLETE" && v.senses.some(s => s.comparisons.some(c => c.cognate === "UNKNOWN" || c.falseFriend === "UNKNOWN"))) {
    invalid("Unresolved comparison cannot claim COMPLETE");
  }
});

const publicSenseSchema = z.object({
  id, englishTranslations: z.array(text).min(1), lexicalProperties: lexicalPropertiesSchema,
  usage: z.array(z.object({ geographicScope: geographicScopeSchema, regions: z.array(regionSchema), registers: z.array(registerCodeSchema), slang: assessmentSchema }).strict()),
  comparisons: z.array(z.object({ englishWord: text, cognate: assessmentSchema, falseFriend: assessmentSchema }).strict()),
}).strict();
export const dictionaryResponseSchema = z.object({
  id, lemma: text, partOfSpeech: partOfSpeechSchema, senses: z.array(publicSenseSchema),
  forms: z.array(z.object({ formId: id, spelling: text, analyses: z.array(z.object({ id, grammar: grammarSchema, varietyIds: uniqueIds }).strict()) }).strict()),
  variants: z.array(z.object({ id, formId: id, spelling: text, targetAnalysisId: id.nullable(), targetFormationId: id.nullable(), senseIds: uniqueIds }).strict()),
  formations: z.array(z.object({ id, formId: id, spelling: text, grammar: grammarSchema, senseIds: uniqueIds }).strict()),
}).strict();
export type DictionaryWrite = z.infer<typeof dictionaryWriteSchema>;
export type DictionaryResponse = z.infer<typeof dictionaryResponseSchema>;

export function toDictionaryResponse(input: unknown, regionInput: unknown): DictionaryResponse {
  const value = dictionaryWriteSchema.parse(input);
  const regions = new Map(z.array(regionSchema).parse(regionInput).map(r => [r.id, r]));
  const resolveRegion = (regionId: string) => {
    const region = regions.get(regionId);
    if (!region) throw new Error("Missing region reference");
    return region;
  };
  return dictionaryResponseSchema.parse({
    id: value.identity.id, lemma: value.identity.lemma, partOfSpeech: value.identity.partOfSpeech,
    senses: [...value.senses].sort((a,b) => a.displayOrder - b.displayOrder).map(s => ({
      id: s.id, englishTranslations: s.englishTranslations, lexicalProperties: s.lexicalProperties,
      usage: s.usage.map(u => ({ geographicScope: u.geographicScope, regions: u.regionIds.map(resolveRegion), registers: u.registers, slang: u.slang })),
      comparisons: s.comparisons.map(c => ({ englishWord: c.englishWord, cognate: c.cognate, falseFriend: c.falseFriend })),
    })),
    forms: value.forms.filter(f => value.analyses.some(a => a.formId === f.id)).map(f => ({
      formId: f.id, spelling: f.spelling,
      analyses: value.analyses.filter(a => a.formId === f.id).map(a => ({ id: a.id, grammar: a.grammar, varietyIds: a.varietyIds })),
    })),
    variants: value.variants.filter(v => v.state === "ACCEPTED").map(v => ({
      id: v.id, formId: v.formId, spelling: value.forms.find(f => f.id === v.formId)!.spelling,
      targetAnalysisId: v.targetAnalysisId, targetFormationId: v.targetFormationId, senseIds: v.senseIds,
    })),
    formations: value.formations.filter(f => f.state === "ACCEPTED").map(f => ({
      id: f.id, formId: f.formId, spelling: value.forms.find(w => w.id === f.formId)!.spelling,
      grammar: f.grammar, senseIds: f.senseIds,
    })),
  });
}

// Provider-independent lexical-enrichment output. The adapter binds the requested entry,
// reconciles sense identities and attaches evidence; this is never a direct DB write.
export const wordEnrichmentResultSchema = z.object({
  requestId: id, entryId: id,
  senses: z.array(z.object({
    senseKey: version, englishTranslations: z.array(text).min(1),
    lexicalProperties: lexicalPropertiesSchema,
    usage: z.array(z.object({
      geographicScope: geographicScopeSchema, regionCodes: z.array(version),
      registers: z.array(registerCodeSchema), slang: assessmentSchema,
    }).strict()),
    comparisons: z.array(z.object({ englishWord: text, cognate: assessmentSchema, falseFriend: assessmentSchema }).strict()),
  }).strict()).min(1).refine(xs => new Set(xs.map(s => s.senseKey)).size === xs.length, "Duplicate sense keys"),
}).strict();
export type WordEnrichmentResult = z.infer<typeof wordEnrichmentResultSchema>;

// Accepted independent facts only. This is a minimum projection, not a claim that
// every enrichment stage is COMPLETE or that a contextual sense was selected.
export const dictionaryMinimumSchema = z.object({
  entryId: id, lemma: text, partOfSpeech: partOfSpeechSchema,
  senses: z.array(z.object({
    senseId: id, englishTranslations: z.array(text).min(1),
  }).strict()).min(1),
}).strict();
export type DictionaryMinimum = z.infer<typeof dictionaryMinimumSchema>;
export function toDictionaryMinimum(input: unknown): DictionaryMinimum | null {
  const entry = dictionaryWriteSchema.parse(input);
  if (!entry.senses.length) return null;
  return dictionaryMinimumSchema.parse({
    entryId: entry.identity.id, lemma: entry.identity.lemma, partOfSpeech: entry.identity.partOfSpeech,
    senses: [...entry.senses].sort((a, b) => a.displayOrder - b.displayOrder).map(s => ({
      senseId: s.id, englishTranslations: s.englishTranslations,
    })),
  });
}
