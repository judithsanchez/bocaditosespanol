// DESIGN DRAFT: isolated from lib/ and all runtime/provider integrations.
import { z } from "zod";
import { GRAMMAR_TOPIC_CODES, GRAMMAR_TOPIC_SET_VERSION } from "./topic-catalogue";
import { id, text, count, version, uniqueIds, ownerOverrideSchema, isSelected } from "./domain";

export const grammarTopicCodeSchema = z.enum(GRAMMAR_TOPIC_CODES);
export const countingPolicySchema = z.enum(["UNIQUE_PASSAGES"]);
export const grammarStateSchema = z.enum(["READY", "UNRESOLVED"]);

export const artistInputSchema = z.object({ name: text }).strict();

// Ordered artist IDs preserve the credit order; this is not lyric ordering.
export const songInputSchema = z.object({
  youtubeVideoId: text,
  title: text,
  artistIds: z.array(id).min(1).refine(
    (ids) => new Set(ids).size === ids.length,
    "Duplicate artist identifiers",
  ),
}).strict();

export const songWordInputSchema = z.object({
  songId: id,
  entryId: id,
  senseIds: uniqueIds,
}).strict();

// Owner and automatic writes are separate operations. Neither accepts the other's field.
export const ownerWordAdjustmentSchema = z.object({
  songId: id, entryId: id, ownerOverride: ownerOverrideSchema,
}).strict();
export const ownerSenseAdjustmentSchema = z.object({
  songId: id, entryId: id, senseId: id, ownerOverride: ownerOverrideSchema,
}).strict();
export const automaticWordSelectionSchema = songWordInputSchema;
const selectedMeaningSchema = z.object({
  senseId: id, automaticSelected: z.boolean(), ownerOverride: ownerOverrideSchema,
}).strict();
export const storedWordSelectionSchema = z.object({
  entryId: id, lemma: text, automaticSelected: z.boolean(), ownerOverride: ownerOverrideSchema,
  meanings: z.array(selectedMeaningSchema).refine(xs => new Set(xs.map(x => x.senseId)).size === xs.length, "Duplicate meanings"),
}).strict();

export function toSelectedVocabulary(input: unknown): SongResponse["vocabulary"] {
  const rows = z.array(storedWordSelectionSchema).parse(input);
  if (new Set(rows.map(r => r.entryId)).size !== rows.length) throw new Error("Duplicate word links");
  const selected = (r: { automaticSelected: boolean; ownerOverride: z.infer<typeof ownerOverrideSchema> }) =>
    isSelected({ automaticSelected: r.automaticSelected, ownerOverride: r.ownerOverride });
  return rows.filter(selected).map(row => ({
    entryId: row.entryId, lemma: row.lemma,
    senseIds: row.meanings.filter(selected).map(s => s.senseId),
  }));
}

const topicCountSchema = z.object({
  topicCode: grammarTopicCodeSchema,
  occurrenceCount: count,
}).strict();

// Internal, source-free aggregate output, not a request to add an AI call.
// The application supplies IDs/versions/time; no source text or raw responses.
export const grammarAggregateSchema = z.object({
  songId: id,
  state: grammarStateSchema,
  countingPolicy: countingPolicySchema,
  fullSongWordCount: count,
  countedWordCount: count,
  unresolvedItemCount: count,
  analyzerVersion: version,
  segmentationVersion: version,
  topicSetVersion: z.literal(GRAMMAR_TOPIC_SET_VERSION),
  analyzedAt: z.string().datetime(),
  topicCounts: z.array(topicCountSchema),
}).strict().superRefine((value, ctx) => {
  const invalid = (message: string) => ctx.addIssue({ code: "custom", message });
  if (value.countedWordCount > value.fullSongWordCount) {
    invalid("Counted words exceed the full-song word count");
  }
  if (new Set(value.topicCounts.map((row) => row.topicCode)).size !== value.topicCounts.length) {
    invalid("Duplicate topic counts");
  }
  if (value.state === "READY") {
    if (value.unresolvedItemCount !== 0) invalid("READY analysis cannot contain unresolved items");
    // Every predicate in the configured catalogue needs a result, including zero.
    if (value.topicCounts.length !== grammarTopicCodeSchema.options.length) {
      invalid("READY analysis must include a result for every configured topic, including zero");
    }
    if (value.fullSongWordCount > 0 && value.countedWordCount === 0) {
      invalid("Nonempty ready analysis requires counted words");
    }
    if (value.topicCounts.some((row) => row.occurrenceCount > value.countedWordCount)) {
      invalid("A topic count exceeds the retained word count");
    }
  } else {
    if (value.unresolvedItemCount === 0) invalid("UNRESOLVED analysis requires unresolved items");
    if (value.topicCounts.length !== 0) invalid("Do not publish partial topic counts");
  }
});

export const grammarSummarySchema = z.object({
  countingPolicy: countingPolicySchema,
  countedWordCount: count,
  topics: z.array(topicCountSchema.extend({
    occurrencesPer100Words: z.number().nonnegative().nullable(),
  }).strict()),
}).strict();

// Null grammar yields no grammar section/uncertainty label in the student UI.
// The dictionary response can resolve the selected sense IDs separately.
export const songResponseSchema = z.object({
  id,
  youtubeVideoId: text,
  title: text,
  artists: z.array(z.object({ id, name: text }).strict()).min(1),
  vocabulary: z.array(z.object({
    entryId: id,
    lemma: text,
    senseIds: uniqueIds,
  }).strict()),
  grammar: grammarSummarySchema.nullable(),
}).strict();

export type SongInput = z.infer<typeof songInputSchema>;
export type SongResponse = z.infer<typeof songResponseSchema>;
export type GrammarAggregate = z.infer<typeof grammarAggregateSchema>;
export type GrammarSummary = z.infer<typeof grammarSummarySchema>;

export function toGrammarSummary(input: unknown): GrammarSummary | null {
  if (input === null) return null; // No completed profile yet.
  const result = grammarAggregateSchema.parse(input);
  if (result.state !== "READY") return null;
  return grammarSummarySchema.parse({
    countingPolicy: result.countingPolicy,
    countedWordCount: result.countedWordCount,
    topics: result.topicCounts.map((row) => ({
      ...row,
      occurrencesPer100Words: result.countedWordCount === 0
        ? null
        : 100 * row.occurrenceCount / result.countedWordCount,
    })),
  });
}
