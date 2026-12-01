# Content processing pipeline

Verified 2026-12-01 on `codex/orchestrator-efficiency`, using stored data only. No AI requests were made. This is a library; there is no replacement CLI or web server.

## Entry point and stage order

Construct `ContentProcessingPipeline(input, options)` and call `processText()`. It validates the request, refreshes vocabulary membership once, runs the stages below sequentially, and returns the actual processed context plus assembled content.

1. Format and deduplicate sentences.
2. Tokenize distinct sentence content once, retain ordered sentence links, and identify new vocabulary.
3. Translate sentences.
4. Select learning insights (an empty selection is valid).
5. Enrich new words with senses.
6. Analyze cognates.
7. Detect slang.
8. Enrich grammar by part of speech and merge into original token/sense order.

All enrichments remain. Prompt factories, response schemas sent to AI, provider/SDK calls, models, retry behavior, timeouts and rate limits are unchanged. Constructors for live stages are lazy; supplied replay stages never fall back to live providers. The inherited `process(context)` is a low-level generic runner, not this entry point: it bypasses session handling, validation, content assembly and persistence policy. Use `processText()` for content processing.

## Batching and metrics

`batchSizes` accepts positive safe-integer overrides for individual enrichment stages. Defaults preserve the previous sizes: translation 5, insights 5, senses 10, cognates 10, slang 5 and grammar 10. Insights/slang defaults follow the unchanged provider configuration. No larger default was chosen without live output-quality evidence.

`getMetrics()` returns defensive copies of stage status/duration and batch progress. `processedItems` counts consumed input; `returnedItems` counts output, which can be smaller for selected insights. Metrics contain no sentence text. They do not report billed tokens, actual monetary savings or reliable retry counts. Execution remains sequential: existing limiters are per processor, and timeout races do not cancel requests, so safe concurrency needs a later calling-layer change.

## Session reuse

A pipeline owns a `PipelineSession` by default. Pass the same session to several pipelines to share it. Reuse keys include the request, vocabulary IDs, batch sizes, unchanged AI settings, and stage identities. Injected stages must share object identities to share cached work; clear the session if their internal behavior changes.

```typescript
const session = new PipelineSession<ContentProcessingContext>();
const pipeline = new ContentProcessingPipeline(input, {session});
const result = await pipeline.processText();
const repeated = await pipeline.processText();
const fresh = await pipeline.processText({fresh: true});
const metrics = pipeline.getMetrics();
pipeline.clearSession();
```

This example describes the API and would invoke live AI without complete replay adapters. It was not executed against AI during this refactor.

The cache stores only consecutive validated successful stages. A thrown stage leaves its last valid checkpoint available for retry. Nonempty cognate, slang and grammar outputs cannot currently certify success because failures/default flags can look alike; they are returned but marked `unverified`, rerun, and excluded from the cached prefix. Valid translated sentences, insights and senses can be reused. Empty vocabulary stages can be fully reused. Structural validation is not a linguistic-quality guarantee.

Default retention is eight checkpoints and 16 MiB of serialized snapshot bytes, with least-recently-used eviction. This bounds retained snapshots, not total heap or queued work. Inputs and outputs are cloned to prevent caller mutations corrupting the cache. Clear invalidates in-flight cache writes. Fresh runs bypass session reads while still using existing dictionary membership; they may populate new valid checkpoints. Checkpoints never go to disk. Dropping the session/process removes reuse across restarts.

## Storage and completion

The default `persistence: 'memory'` writes nothing. The orchestrator never saves sentence or content payloads, including in `persistence: 'vocabulary'` mode. Legacy write-service methods still exist for separate callers; stored historical data was not deleted or migrated.

Vocabulary mode saves only eligible independent tokens and refuses unavailable/malformed dictionary reads. It currently withholds nonempty word outputs because the final enrichment stages cannot certify success. This is an intentional limit, not a completed vocabulary persistence flow. Nonword tokens are preserved in returned results. Existing dictionary entries continue to suppress redundant word enrichment.

Sentences are finalized only when translation and insights validate. The former blanket word finalization is removed; an error is not relabeled as success. Consumers must inspect stage metrics and processing state rather than interpret a returned result as complete linguistic enrichment.

## Offline validation

Provide all eight `steps` as a `ContentSteps` record and a read service implementing `getTokenIds()`. Partial injection throws immediately. Replay adapters use stored results; they are not provider implementations. Existing validation used real formatting/token identification/read logic and stored translations/insights/vocabulary under a process-level network deny rule, with the AI key unset. No test files, mocks or data writes were added.

Stored replay covered 213 sentences and 630 words, order/coverage, selective progress, invalid responses, failure resume, repeated/fresh runs, shared sessions, invalidation, mutation isolation, eviction and grammar merging. A known-vocabulary replay reused all eight stages; a replay with four new words reused the first five and reran the last three. Tokenization matched the original implementation on 426 sentence entries while reducing source-derived tokenization calls from 852 to 213.

Existing checks on Node 20.19.0: 26 tests passed, the same seven failed; type checking reported 29 remaining baseline diagnostics (40 before this refactor). These checks do not establish live provider compatibility, grammar response correctness, linguistic quality or real-world cost/latency savings. See the [task record](../../.ai/tasks/orchestrator-efficiency.md).
