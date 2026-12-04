# Non-AI song orchestration

Implemented and verified offline on 2026-12-02; lyric preparation extended on 2026-12-03. This is a library entry point under `lib/pipelines/song` (also exported as `songProcessing` from `lib/index.ts`). The superseded coordinator and deterministic steps were removed on 2026-12-03. Unreplaced AI enrichers and JSON services remain internal legacy components; see the [retirement map](../ContentProcessingPipeline.md).

## Goal and boundaries

Prepare catalogue facts ahead of discovery and prepare excerpt lessons on demand, requesting only missing work. Keep every agreed enrichment, original context, truthful availability and independent topic results. The [implementation goal](../../../.ai/tasks/non-ai-orchestrator.md) records acceptance and verification.

No AI, database, filesystem, logger or network client is imported by these steps. Callers supply source text, segmentation policy, accepted dictionary snapshots, recognizer results and an optional morphology analyzer port. No lyrics, excerpts, translations, contextual insights or occurrence positions are persisted. The code offers no browser-storage exception. Source-bearing objects, memory keys and errors must not be serialized by the future host or provider adapter.

## Processing flow

```mermaid
flowchart TD
    S[Transient source and explicit passage boundaries] --> P[Preserve text and prepare occurrences]
    D[Accepted dictionary snapshot] --> W[Reuse facts and plan missing work]
    P --> M[Optional injected morphology: all lexical alternatives]
    M --> Q[Validate coverage and project source-free candidates]
    P --> W
    W --> C[Catalogue plan: contextual recognition and dictionary gaps]
    C --> G[Validate recognizer coverage and aggregate independent topics]
    W --> E[Lesson plan: choose excerpt using supplied focus and limits]
    E --> A[Await combined translations, insights and unresolved context]
    A --> V[Validate batches and preserve successful results in memory]
    V --> R[Assemble ready lesson with independent word availability]
```

The non-AI morphology producer is implemented through an injected analyzer. Contextual topic recognition, meanings and AI producers for pending work remain unimplemented. The backend does not equate a plan with a ready lesson or claim that having 69 topic codes implements 69 detectors.

## Steps and contracts

| Component | Responsibility |
| --- | --- |
| `lrclib.ts` | Pure response-to-source adapter. Prefer unchanged plain text; otherwise extract timed text in cue order. Suggest blank-line blocks as passage ranges. No fetch, persistence or playback dependency. |
| `source.ts`, `tokenization.ts` | Preserve original text and UTF-16 offsets. Tokenize the whole source once with Intl plus conservative written-mark handling; reject split-token boundaries. Preserve each occurrence and reviewed display-only spans. |
| `morphology.ts`, `SongOrchestrator.prepareLexicon` | Run preparation and an injected analyzer, validate strict tool/report contracts and exact source coverage, then explicitly project unaccepted lexical candidates. Never publish them as dictionary minima or recognize contextual topics from bare word possibilities. |
| `DictionaryIndex` | Validate the full supplied snapshot and build accent-sensitive lemma/form lookup. Preserve multiple accepted entries/analyses; ignore candidate/rejected variants. Return defensive copies. Malformed snapshots fail closed rather than masquerade as an empty dictionary. |
| `work.ts` | Deduplicate missing work by entry. Retryable PENDING/FAILED stages enter lexical or morphology plans; completed UNSUPPORTED/UNRESOLVED stages do not automatically retry forever. Preserve original occurrences for unknown forms. |
| `grammar.ts` | Validate recognizer units and full passage coverage for each READY topic. Deduplicate identical topic/unit spans, count only retained passages and emit explicit PENDING/null for omitted topics. No linguistic recognition is invented. |
| `selection.ts` | Select contiguous complete sentences using an explicit maximum word count, maximum sentence count and policy version. Prefer fewer sentences, then source order. Require supported focus matches and reject whole-song selections. Unknown topics yield NEEDS_TOPIC_ANALYSIS, not a false no-match. |
| `LessonAnalysisAccumulator` | Accept valid complete sentence batches in any arrival order; preserve successful batches after failure. Reject duplicate/foreign results. `remainingInput()` gives only missing sentences/occurrences, or null when complete. |
| `MemoryWorkCache` | Bound successful results by entries/serialized bytes, clone reads/writes, share in-flight work, bypass reuse on fresh runs and isolate caller cancellation. Count cancelled work against concurrency until it actually settles. |
| `SongOrchestrator` | Coordinate source reuse, catalogue and lesson plans, immutable completion handles, per-word readiness, result validation and memory-only completed-lesson reuse. |

Canonical Zod/TypeScript contracts now live in [`lib/contracts`](../../contracts). The original `docs/design/song-model/*.ts` locations re-export them for compatibility. Prisma remains a design schema; no migration/client or persistent writer was introduced.

## Source and counting policy

D45 defers synchronized playback: an embedded video alongside excerpts is sufficient for the initial experience. Source preparation does not require video alignment.

`lrclibSourceInput(response)` returns `{recordId, format, source}`. Its preferred plain-text branch preserves original text exactly; the LRC fallback strips recognized timing/metadata tags and retains repeated timed occurrences in timestamp order. Instrumental, empty and malformed fallback sources fail with a fixed code. Fallback offsets refer to the extracted text, not the original LRC bytes. This adapter does not implement network retries or source retrieval. Blank-line blocks and Intl sentence boundaries are mechanical suggestions; they are not linguistically reviewed excerpts or a settled catalogue counting policy.

Written-token version `intl-es-marked-forms-v2` retains adjacent unpaired apostrophes and trailing ASCII hyphens on words. Paired single quotation marks remain punctuation. The apostrophe/quote rule is a heuristic; ambiguous punctuation stays subject to review. Internal apostrophes follow Intl boundaries. Orthography flags record apostrophes, trailing hyphens, numeric forms and parentheses; they do not assign language, POS, expansions or contextual meanings. Never strip a truncation marker and treat the resulting ordinary-word match as evidence for the original form. Lookup uses exact accent-sensitive written forms and independently accepted variants only.

D46 is enforced with caller-reviewed `source.displayOnlySpans`: ordered, nonoverlapping UTF-16 ranges with reason `FOREIGN_LANGUAGE` or `VOCALIZATION`. They must contain whole occurrences. Their text remains in sentences and activity words; their Spanish dictionary lookup/enrichment and contextual word-analysis work are skipped. The output words remain unavailable for Spanish details even if a Spanish homograph exists. Sentence-level translation/insight input still contains the original context. Parentheses alone never imply vocalization. No automatic language detector or vocal classifier has been implemented; unknown forms are not silently excluded. An annotation change alters source-cache identity. These spans and orthography flags remain memory-only.

Display-only occurrences still contribute to the existing word-like counting denominator. No new foreign-language/vocal counting exclusion is implied by D46. Numbers remain separate tokens, not automatically combined expressions. Source text retains all commas, brackets and other punctuation between token spans.

Review was used to supply annotations in the first trial; this does not add a mandatory human approval gate. A future evaluated classifier can supply supported spans through the same interface.

Callers must provide full-source, ordered, nonoverlapping passage ranges and a segmentation version. Gaps may contain whitespace only. Sentence ranges are optional; the Intl default is a mechanical baseline, not proof of coherent pedagogical segmentation. For lyrics with sparse punctuation, supply evaluated sentence boundaries. Empty/nonword source is rejected.

D30 equality normalizes Unicode composition, case and extra whitespace only. Changed accents, wording or punctuation remain distinct. The first occurrence of an equivalent passage supplies the counting material; all original passages still need analysis coverage. Numerators and denominators use that same retained material. Do not persist the deduplication keys, ranges or recognition units.

Excerpt limits are required configuration, not hardcoded product decisions. The baseline selector does not rank teaching quality, map learner levels or split a single long sentence to force a match. It returns NO_SUITABLE_EXCERPT when no whole-sentence excerpt fits. A semantic recognizer must verify requested semantic topics; morphology alone is insufficient.

## Catalogue API

1. Construct `DictionaryIndex(acceptedSnapshots, dictionaryVersion)` and `SongOrchestrator(index, analysisVersion)`.
2. `await orchestrator.prepareSource(sourceInput, {signal, fresh})` prepares/reuses the source in memory.
3. `planCatalogue({requestId, songId}, source)` returns full-song contextual input and separate missing dictionary/morphology work. Do not generate full-song translations or insights for this operation.
4. Once recognizers supply topic evaluations, `completeCatalogue(plan, evaluations, {analyzedAt}, signal)` returns a validated source-free aggregate plus retryable pending/failed topic codes.

PREPARED means the counting scope and explicit statuses exist; it does not mean every topic is ready. An invalid source/counting scope cannot produce a replacement aggregate. The future writer must atomically publish the complete validated snapshot and preserve prior accepted state on failure. Dictionary publication requires a separate evidence-reconciliation/write adapter; lexical proposals are never directly persisted.

## Lesson API and AI handoff

`planLesson({requestId, songId, focus}, source, excerptPolicy, evaluations, {signal, fresh})` returns one of:

- `NEEDS_TOPIC_ANALYSIS`: missing recognizer coverage; full source remains temporary.
- `UNAVAILABLE / NO_SUITABLE_EXCERPT`: evaluated focus/limits do not yield an excerpt.
- `NEEDS_LESSON_ANALYSIS`: selected sentences and typed missing-work plan.
- `READY`: an already validated matching lesson is still in this orchestrator's memory.

For a pending lesson, `plan.work.input` is the complete internal occurrence contract. `plan.work.contextInput` contains all selected sentences but only occurrences needing contextual assistance. `contextCandidates` describes exactly those offered analysis IDs, not all forms of every dictionary entry. `localInterpretations` supplies uniquely supported local analyses or explicit unresolved detailed grammar where the known POS/meaning already satisfies word availability. Roles/reflexivity remain unknown unless independently established. Full `work.dictionary` snapshots are for local validation, not wholesale prompt content.

The future combined lesson operation returns literal/natural translations, completed insight analysis (null insight is valid), and interpretations/proposals for `contextInput` only. `completeLesson(plan, result, {signal})` combines it with local interpretations, validates exact coverage and projects each word independently. An uncertain/failed contextual result does not remove a supported dictionary minimum. An unknown word stays unavailable. New lexical proposals do not grant availability until reconciled into an accepted dictionary snapshot; construct the next coordinator with that updated snapshot/version.

Use `batchLessonWork(work, {maxSentences, maxCharacters})` to bound sentence batches. Limits count source UTF-16 characters, not provider tokens; the adapter must also budget candidate/prompt/output tokens. Lexical and morphology plans remain outside sentence batches so repeated words are not enriched per batch. A batch never splits a sentence.

For retries, create `new LessonAnalysisAccumulator(plan.work.contextInput)`. Accept each successful `batch.contextInput` and its result; retry only `remainingInput()`. When complete, pass `accumulator.result()` to `completeLesson`. Validation errors have fixed codes without raw payloads. No automatic provider retry/call is hidden in these methods.

## Reuse, cancellation and limits

Dictionary facts are supplied independently of temporary source reuse. Source cache keys include the complete input and segmentation policy; lesson keys include selected input, focus, excerpt policy, analysis version and dictionary revision. Change revisions when accepted facts or behavior change. Repeated requests receive their own request ID around reused activity data. Pending/invalid lesson results never enter the completed-lesson cache.

Each source/lesson cache defaults to eight entries, 16 MiB of serialized values and four in-flight operations. These are per-cache bounds, not total heap bounds; a caller-owned plan/accumulator and a currently executing input also occupy memory. Drop plans/accumulators when done. Nothing survives process/session disposal.

`clear()` removes owned cache/plan references, invalidates old handles and aborts active shared work. Cancelling one waiter does not cancel other waiters; cancelling the final waiter signals cancellation. An adapter that ignores AbortSignal may continue executing, so its slot remains occupied until settlement. No promise is made that aborting a local wait cancels a remote provider request. Fresh cache computations cannot be overwritten by an older in-flight result. No automatic timeout, durable job queue or background refresh scheduler exists.

## Verification and next work

Run the durable offline unit tests and focused type check with the pinned Node version:

```bash
nvm use
npm run test:song
npm run typecheck:song
```

On 2026-12-03, all 78 tests in seven suites passed with network access denied, and the focused TypeScript check passed. Tests use synthetic text and dictionary entries; no saved song lyrics, live services or paid AI. Coverage includes source offsets/marked forms, LRCLIB adaptation, foreign/vocal routing, dictionary alternatives, missing-work deduplication, counting/topic coverage, excerpt selection, validated batch retries, word readiness, immutable plans, cache bounds and cancellation.

For coverage, run `npm run test:song -- --coverage --collectCoverageFrom='lib/pipelines/song/*.ts' --coverageDirectory=logs/song-test-coverage`; output stays in the ignored logs directory. `npm test -- --runInBand` still runs every retained suite: 99 passed / seven existing legacy failures. Full `npm run typecheck` reports 23 existing legacy diagnostics, down from 29 after removing superseded code. See the [cleanup task](../../../.ai/tasks/legacy-cleanup-unit-tests.md) for boundaries.

Earlier evidence: 103 inline orchestration checks and 70 additional preparation checks passed. The selected Pedro Navajas record also passed source/work planning in memory, without a saved lyric fixture. See the [preparation task](../../../.ai/tasks/pedro-navajas-preparation.md).

Still required: network source retrieval, evaluated segmentation/language/linguistic recognizers, lexical evidence reconciliation, Prisma writers, provider-compatible schemas/prompts and actual AI adapters. The prepared source is not a ready linguistic analysis or lesson. Measure requests, tokens, retry rate, quality and latency before claiming savings.

2026-12-04 follow-up: full repository checks now pass (114 tests including inspector cases; zero TypeScript errors). See [core fixes](../../../.ai/tasks/remaining-core-checks.md) and the disposable [song inspector](../../../tools/song-inspector/README.md). Earlier failed counts above remain historical evidence.

## Automatic dictionary evidence — 2026-12-04

`prepareLexicon(input, morphologyAnalyzer, {dictionary: dictionaryEnricher, signal, fresh})` runs source preparation, validated morphology and dictionary evidence in order. The injected `DictionaryEnricher` receives sorted unique eligible spellings and discovered lemmas, never sentence text, song IDs or occurrence order. The built-in `KaikkiDictionaryService` is adopted and wired by the inspector on every load/replan. Omit the dictionary dependency only for morphology-only callers; their `dictionaryEvidence` is null.

`dictionary-evidence.ts` validates provider results with the shared evidence schema and checks requested seed coverage. Bad reports fail with a content-free error; cleared/cancelled runs cannot return completed evidence. Individual lookup failures/misses remain in the report alongside successes. Reuse is owned by the injected provider and survives a coordinator's per-run cleanup; explicitly clear provider caches when disposing the session.

The report retains all source senses, POS alternatives and supplementary forms. It does not publish accepted dictionary entries or infer sentence meaning. No new Prisma model is needed for this transient evidence. See the [Kaikki provider notes](../../../.ai/knowledge-base/dependencies/kaikki.md).
