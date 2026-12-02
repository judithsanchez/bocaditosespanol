// DESIGN DRAFT: isolated from lib/ and all runtime/provider integrations.
import { z } from "zod";
import { GRAMMAR_TOPIC_CODES, GRAMMAR_TOPIC_SET_VERSION } from "./topic-catalogue";

export const grammarTopicCodeSchema = z.enum(GRAMMAR_TOPIC_CODES);
export const countingPolicySchema = z.enum(["UNIQUE_PASSAGES"]);
export const grammarStateSchema = z.enum(["READY", "UNRESOLVED"]);

const id = z.string().uuid();
const text = z.string().trim().min(1);
const version = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/);
const count = z.number().int().min(0).max(2147483647);
const uniqueIds = z.array(id).refine(
  (ids) => new Set(ids).size === ids.length,
  "Duplicate identifiers",
);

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
