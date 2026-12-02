// MEMORY ONLY: these shapes must never be sent to a persistence writer/logger/durable queue.
// Proposed provider-independent operation contracts; no prompts or AI calls are changed.
import { z } from "zod";
import { id, text, count, uniqueIds, grammarSchema, partOfSpeechSchema, feature } from "./domain";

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
  grammar: grammarSchema,
}).strict().refine(v => v.partOfSpeech === v.grammar.partOfSpeech, "Proposal POS mismatch");
const occurrenceInterpretationSchema = z.object({
  occurrenceId: id, state: z.enum(["RESOLVED", "UNRESOLVED", "UNSUPPORTED"]),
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

// Student output deliberately excludes internal candidate/proposal/role/group data.
export const activityResponseSchema = z.object({
  songId: id.nullable(), sentences: z.array(sentenceSchema.extend({
    literalEnglish: text, naturalEnglish: text, interpretation: z.enum(["SUPPORTED", "AMBIGUOUS"]),
    learningInsight: sentenceResultSchema.shape.learningInsight,
  }).strict()),
}).strict();
export type ActivityResponse = z.infer<typeof activityResponseSchema>;
export function toActivityResponse(input: unknown, output: unknown): ActivityResponse {
  const request = activityAnalysisInputSchema.parse(input);
  const result = validateActivityResult(request, output);
  const translated = new Map(result.sentences.map(s => [s.sentenceId, s]));
  return activityResponseSchema.parse({ songId: request.songId,
    sentences: request.sentences.map(s => ({ ...s, ...translated.get(s.sentenceId)! })),
  });
}
