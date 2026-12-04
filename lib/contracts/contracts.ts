// Canonical song contracts, shared by runtime orchestration and design exports.
import { z } from "zod";
import { GRAMMAR_TOPIC_CODES, GRAMMAR_TOPIC_SET_VERSION } from "./topic-catalogue";
import { id, text, count, version, uniqueIds, ownerOverrideSchema, isSelected } from "./domain";

export const grammarTopicCodeSchema = z.enum(GRAMMAR_TOPIC_CODES);
export const countingPolicySchema = z.enum(["UNIQUE_PASSAGES"]);
export const grammarTopicStateSchema = z.enum(["PENDING", "READY", "UNRESOLVED", "UNSUPPORTED", "FAILED"]);
export const GRAMMAR_AGGREGATE_VERSION = "grammar-aggregate-v2" as const;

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

// READY means this predicate was evaluated over the full agreed counting scope.
// Other states never carry a partial/guessed count, including an invented zero.
export const grammarTopicResultSchema = z.object({
  topicCode: grammarTopicCodeSchema,
  state: grammarTopicStateSchema,
  occurrenceCount: count.nullable(),
}).strict().superRefine((row, ctx) => {
  if ((row.state === "READY") !== (row.occurrenceCount !== null)) {
    ctx.addIssue({ code: "custom", message: "Only READY topics carry an exact count" });
  }
});

// Internal source-free snapshot, prepared for catalogue discovery, not an AI payload.
// No profile until source/segmentation has supplied a valid shared denominator.
export const grammarAggregateSchema = z.object({
  songId: id,
  schemaVersion: z.literal(GRAMMAR_AGGREGATE_VERSION),
  countingPolicy: countingPolicySchema,
  fullSongWordCount: count,
  countedWordCount: count,
  analyzerVersion: version,
  segmentationVersion: version,
  topicSetVersion: z.literal(GRAMMAR_TOPIC_SET_VERSION),
  analyzedAt: z.string().datetime(),
  topics: z.array(grammarTopicResultSchema),
}).strict().superRefine((value, ctx) => {
  const invalid = (message: string) => ctx.addIssue({ code: "custom", message });
  if (value.countedWordCount > value.fullSongWordCount) invalid("Counted words exceed full-song words");
  if (value.fullSongWordCount > 0 && value.countedWordCount === 0) invalid("Nonempty source requires retained words");
  if (new Set(value.topics.map(row => row.topicCode)).size !== value.topics.length) invalid("Duplicate topics");
  // Coverage is explicit even when only some topics are ready. Missing is never zero.
  if (value.topics.length !== GRAMMAR_TOPIC_CODES.length) invalid("Every configured topic needs a status");
  if (value.topics.some(row => row.occurrenceCount !== null && row.occurrenceCount > value.countedWordCount)) {
    invalid("Topic count exceeds retained words");
  }
});

export const grammarSummarySchema = z.object({
  countingPolicy: countingPolicySchema,
  countedWordCount: count,
  topics: z.array(topicCountSchema.extend({
    occurrencesPer100Words: z.number().nonnegative().nullable(),
  }).strict()),
}).strict();

// Null means no supported topic results. Partial availability exposes only READY topics.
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
  const ready = result.topics.filter(row => row.state === "READY");
  if (!ready.length) return null;
  return grammarSummarySchema.parse({
    countingPolicy: result.countingPolicy,
    countedWordCount: result.countedWordCount,
    topics: ready.map((row) => ({
      topicCode: row.topicCode,
      occurrenceCount: row.occurrenceCount!,
      occurrencesPer100Words: result.countedWordCount === 0
        ? null
        : 100 * row.occurrenceCount! / result.countedWordCount,
    })),
  });
}
