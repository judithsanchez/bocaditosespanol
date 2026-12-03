// DESIGN ONLY. Metadata requests may be queued; lyric-bearing results remain memory-only.
import { z } from "zod";
import { id } from "./domain";
import { grammarAggregateSchema, grammarTopicCodeSchema } from "./contracts";
import { lessonPreparationResultSchema } from "./activity-contracts";

// Combination is explicit so an adapter cannot silently choose AND versus OR.
// This supports backend queries without selecting a frontend filter design.
export const catalogueFilterSchema = z.object({
  topicCodes: z.array(grammarTopicCodeSchema).min(1)
    .refine(xs => new Set(xs).size === xs.length, "Duplicate filter topics"),
  match: z.enum(["ALL", "ANY"]),
}).strict();

function matchesTopics(filter: z.infer<typeof catalogueFilterSchema>, supported: Set<string>): boolean {
  return filter.match === "ALL"
    ? filter.topicCodes.every(code => supported.has(code))
    : filter.topicCodes.some(code => supported.has(code));
}

export function matchesCatalogueFilter(filterInput: unknown, aggregateInput: unknown): boolean {
  const filter = catalogueFilterSchema.parse(filterInput);
  if (aggregateInput === null) return false;
  const aggregate = grammarAggregateSchema.parse(aggregateInput);
  return matchesTopics(filter, new Set(aggregate.topics
    .filter(t => t.state === "READY" && t.occurrenceCount! > 0).map(t => t.topicCode)));
}

// Advance catalogue work: no learner level, excerpt, translation or raw provider payload.
export const cataloguePreparationRequestSchema = z.object({ requestId: id, songId: id }).strict();
export const cataloguePreparationResultSchema = z.discriminatedUnion("state", [
  z.object({ requestId: id, state: z.literal("PREPARED"), grammar: grammarAggregateSchema }).strict(),
  z.object({ requestId: id, songId: id, state: z.literal("FAILED"),
    reason: z.enum(["SOURCE_UNAVAILABLE", "COUNTING_SCOPE_FAILED"]),
  }).strict(),
]);
export function validateCataloguePreparation(requestInput: unknown, resultInput: unknown) {
  const request = cataloguePreparationRequestSchema.parse(requestInput);
  const result = cataloguePreparationResultSchema.parse(resultInput);
  const songId = result.state === "PREPARED" ? result.grammar.songId : result.songId;
  if (request.requestId !== result.requestId || request.songId !== songId) throw new Error("Catalogue request mismatch");
  return result;
}

// Created after the learner selects a song. The backend selects excerpts from
// transient lyrics under its configured owner policy; learners do not submit text.
export const lessonPreparationRequestSchema = z.object({
  requestId: id, songId: id, focus: catalogueFilterSchema.nullable(),
}).strict();

// READY does not promise every word or optional enrichment is available.
// A no-match result is explicit; this contract does not choose a fallback UI.
export function validatePreparedLesson(requestInput: unknown, resultInput: unknown) {
  const request = lessonPreparationRequestSchema.parse(requestInput);
  const result = lessonPreparationResultSchema.parse(resultInput);
  const songId = result.state === "READY" ? result.activity.songId : result.songId;
  if (request.requestId !== result.requestId || request.songId !== songId) throw new Error("Lesson request mismatch");
  if (result.state === "READY" && request.focus &&
      !matchesTopics(request.focus, new Set(result.matchedTopicCodes))) {
    throw new Error("Prepared excerpts do not satisfy the requested focus");
  }
  return result;
}
