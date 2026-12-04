// MEMORY ONLY: these shapes must never be sent to a persistence writer/logger/durable queue.
// Proposed provider-independent operation contracts; no prompts or AI calls are changed.
import { z } from "zod";
import { id, text, count, uniqueIds, grammarSchema, partOfSpeechSchema, feature } from "./domain";
import { grammarTopicCodeSchema } from "./contracts";
import { dictionaryWriteSchema, dictionaryMinimumSchema, toDictionaryMinimum } from "./dictionary-contracts";

const sentenceSchema = z.object({ sentenceId: id, content: z.string().min(1) }).strict();
const occurrenceSchema = z.object({
  occurrenceId: id, sentenceId: id, surface: z.string().min(1), start: count, end: count,
  candidateAnalysisIds: uniqueIds,
}).strict();
export const activityAnalysisInputSchema = z.object({
  requestId: id, songId: id.nullable(), sentences: z.array(sentenceSchema).min(1),
  occurrences: z.array(occurrenceSchema),
}).strict().superRefine((v, ctx) => {
  const invalid = (message: string) => ctx.addIssue({ code: "custom", message });
  const sentences = new Map(v.sentences.map(s => [s.sentenceId, s.content]));
  if (sentences.size !== v.sentences.length) invalid("Duplicate sentence IDs");
  if (new Set(v.occurrences.map(o => o.occurrenceId)).size !== v.occurrences.length) invalid("Duplicate occurrence IDs");
  for (const o of v.occurrences) {
    const sentence = sentences.get(o.sentenceId);
    // Offsets use JavaScript UTF-16 code units in original text; end is exclusive.
    if (sentence === undefined || o.end <= o.start || o.end > sentence.length || sentence.slice(o.start, o.end) !== o.surface) {
      invalid("Target occurrence does not match its original sentence span");
    }
  }
});

// A lexical proposal is not an accepted dictionary record. The app resolves identity and evidence.
export const lexicalProposalSchema = z.object({
  proposalId: id, occurrenceId: id, lemma: text, partOfSpeech: partOfSpeechSchema,
  grammar: grammarSchema.nullable(),
}).strict().refine(v => v.grammar === null || v.partOfSpeech === v.grammar.partOfSpeech, "Proposal POS mismatch");
const occurrenceInterpretationSchema = z.object({
  occurrenceId: id, state: z.enum(["RESOLVED", "UNRESOLVED", "UNSUPPORTED", "PENDING", "FAILED"]),
  selectedAnalysisId: id.nullable(), selectedProposalId: id.nullable(),
  // Contextual facts are never global flags on the dictionary entry.
  role: feature(z.enum(["AUXILIARY", "MAIN_VERB", "PREDICATIVE", "MODIFIER", "SUBJECT", "OBJECT", "CONNECTOR"])),
  reflexive: feature(z.boolean()), reciprocal: feature(z.boolean()),
}).strict().superRefine((v, ctx) => {
  const chosen = Number(v.selectedAnalysisId !== null) + Number(v.selectedProposalId !== null);
  if (chosen !== (v.state === "RESOLVED" ? 1 : 0)) ctx.addIssue({ code: "custom", message: "Resolved interpretation selects exactly one candidate" });
});
const sentenceResultSchema = z.object({
  sentenceId: id, literalEnglish: text, naturalEnglish: text,
  interpretation: z.enum(["SUPPORTED", "AMBIGUOUS"]),
  // A completed analysis may correctly produce no insight.
  learningInsight: z.object({
    text, difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT", "MASTER"]).nullable(),
  }).strict().nullable(),
}).strict();
export const activityAnalysisResultSchema = z.object({
  requestId: id, sentences: z.array(sentenceResultSchema),
  interpretations: z.array(occurrenceInterpretationSchema), proposals: z.array(lexicalProposalSchema),
}).strict();
export type ActivityAnalysisInput = z.infer<typeof activityAnalysisInputSchema>;
export type ActivityAnalysisResult = z.infer<typeof activityAnalysisResultSchema>;

// Response IDs must belong to this exact request. Parsing shape alone cannot prove coverage.
export function validateActivityResult(input: unknown, output: unknown): ActivityAnalysisResult {
  const request = activityAnalysisInputSchema.parse(input);
  const result = activityAnalysisResultSchema.parse(output);
  if (request.requestId !== result.requestId) throw new Error("Mismatched request");
  const exactIds = (expected: string[], actual: string[]) => {
    const ids = new Set(actual);
    return ids.size === actual.length && ids.size === expected.length && expected.every(x => ids.has(x));
  };
  if (!exactIds(request.sentences.map(s => s.sentenceId), result.sentences.map(s => s.sentenceId))) throw new Error("Sentence coverage mismatch");
  if (!exactIds(request.occurrences.map(o => o.occurrenceId), result.interpretations.map(o => o.occurrenceId))) throw new Error("Occurrence coverage mismatch");
  const occurrences = new Map(request.occurrences.map(o => [o.occurrenceId, o]));
  const proposals = new Map(result.proposals.map(p => [p.proposalId, p]));
  if (proposals.size !== result.proposals.length) throw new Error("Duplicate proposal IDs");
  if (result.proposals.some(p => !occurrences.has(p.occurrenceId))) throw new Error("Foreign proposal occurrence");
  for (const interpretation of result.interpretations) {
    const occurrence = occurrences.get(interpretation.occurrenceId)!;
    if (interpretation.selectedAnalysisId && !occurrence.candidateAnalysisIds.includes(interpretation.selectedAnalysisId)) throw new Error("Analysis was not a candidate for this occurrence");
    if (interpretation.selectedProposalId && proposals.get(interpretation.selectedProposalId)?.occurrenceId !== interpretation.occurrenceId) throw new Error("Proposal belongs to another occurrence");
  }
  return result;
}

// Application-reconciled lexical bindings, NOT provider proposals or contextual choices.
// The adapter must establish each occurrence→entry relationship from accepted lexical
// evidence, including original spelling/variants. IDs alone do not prove that relationship.
export const wordResolutionSchema = z.object({
  occurrenceId: id,
  state: z.enum(["SUPPORTED", "PENDING", "UNRESOLVED", "UNSUPPORTED", "FAILED", "FLAGGED"]),
  entryIds: uniqueIds,
}).strict().refine(v => (v.state === "SUPPORTED") === (v.entryIds.length > 0),
  "Only supported lexical resolution carries accepted entry IDs");
const wordSpan = { occurrenceId: id, sentenceId: id, surface: z.string().min(1), start: count, end: count };
export const activityWordSchema = z.discriminatedUnion("available", [
  z.object({ ...wordSpan, available: z.literal(true), entries: z.array(dictionaryMinimumSchema).min(1) }).strict(),
  z.object({ ...wordSpan, available: z.literal(false) }).strict(),
]);

// Student output excludes internal candidates/proposals/failure details and group data.
export const ACTIVITY_CONTRACT_VERSION = "activity-v2" as const;
export const activityResponseSchema = z.object({
  schemaVersion: z.literal(ACTIVITY_CONTRACT_VERSION),
  songId: id.nullable(), sentences: z.array(sentenceSchema.extend({
    literalEnglish: text, naturalEnglish: text, interpretation: z.enum(["SUPPORTED", "AMBIGUOUS"]),
    learningInsight: sentenceResultSchema.shape.learningInsight,
  }).strict()).min(1),
  words: z.array(activityWordSchema),
}).strict().superRefine((v, ctx) => {
  const invalid = (message: string) => ctx.addIssue({ code: "custom", message });
  const sentences = new Map(v.sentences.map(s => [s.sentenceId, s.content]));
  if (sentences.size !== v.sentences.length) invalid("Duplicate response sentences");
  if (new Set(v.words.map(w => w.occurrenceId)).size !== v.words.length) invalid("Duplicate response words");
  for (const word of v.words) {
    const sentence = sentences.get(word.sentenceId);
    if (sentence === undefined || word.end <= word.start || word.end > sentence.length ||
        sentence.slice(word.start, word.end) !== word.surface) invalid("Response word span mismatch");
    if (word.available && new Set(word.entries.map(e => e.entryId)).size !== word.entries.length) {
      invalid("Duplicate word dictionary entries");
    }
  }
});
export type ActivityResponse = z.infer<typeof activityResponseSchema>;
export function toActivityResponse(
  input: unknown, output: unknown, wordInput: unknown, dictionaryInput: unknown,
): ActivityResponse {
  const request = activityAnalysisInputSchema.parse(input);
  const result = validateActivityResult(request, output);
  const resolutions = z.array(wordResolutionSchema).parse(wordInput);
  const words = new Map(resolutions.map(w => [w.occurrenceId, w]));
  if (words.size !== resolutions.length || words.size !== request.occurrences.length ||
      request.occurrences.some(o => !words.has(o.occurrenceId))) throw new Error("Word resolution coverage mismatch");
  const dictionaries = z.array(dictionaryWriteSchema).parse(dictionaryInput);
  const entries = new Map(dictionaries.map(d => [d.identity.id, toDictionaryMinimum(d)]));
  if (entries.size !== dictionaries.length) throw new Error("Duplicate dictionary entries");
  for (const w of resolutions) {
    if (w.entryIds.some(entryId => !entries.has(entryId))) throw new Error("Unknown accepted dictionary entry");
  }
  const translated = new Map(result.sentences.map(s => [s.sentenceId, s]));
  return activityResponseSchema.parse({ schemaVersion: ACTIVITY_CONTRACT_VERSION, songId: request.songId,
    sentences: request.sentences.map(s => ({ ...s, ...translated.get(s.sentenceId)! })),
    words: request.occurrences.map(o => {
      const { occurrenceId, sentenceId, surface, start, end } = o;
      const span = { occurrenceId, sentenceId, surface, start, end };
      const w = words.get(occurrenceId)!;
      const minimums = w.entryIds.flatMap(entryId => entries.get(entryId) ?? []);
      return minimums.length ? { ...span, available: true, entries: minimums } : { ...span, available: false };
    }),
  });
}

// A failed word is represented inside a READY lesson. Missing required sentence
// results fail validation above; the orchestrator returns a safe lesson failure instead.
export const lessonPreparationResultSchema = z.discriminatedUnion("state", [
  z.object({ requestId: id, state: z.literal("READY"), activity: activityResponseSchema,
    matchedTopicCodes: z.array(grammarTopicCodeSchema).refine(xs => new Set(xs).size === xs.length, "Duplicate matched topics") }).strict(),
  z.object({ requestId: id, songId: id, state: z.literal("UNAVAILABLE"),
    reason: z.enum(["SOURCE_UNAVAILABLE", "TRANSLATION_FAILED", "INSIGHT_ANALYSIS_FAILED", "NO_SUITABLE_EXCERPT"]),
  }).strict(),
]);
