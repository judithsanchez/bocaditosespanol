# Content orchestrator: product flow

## Non-AI replacement foundation — 2026-12-02

The new [song coordinator](../../lib/pipelines/song/README.md) implements separate catalogue/lesson plans, source-preserving preparation, accepted dictionary reuse, missing-work planning, topic aggregation, explicit excerpt selection, validated batch accumulation and bounded memory reuse. Its Zod contracts now live in `lib/contracts`. It calls no provider and persists no source material. AI and contextual grammar-topic recognizers remain unimplemented; a pending plan is not a prepared lesson. The [implementation goal](../tasks/non-ai-orchestrator.md) records the scope and checks.

2026-12-03: [Pedro Navajas preparation](../tasks/pedro-navajas-preparation.md) adds a pure LRCLIB text adapter, whole-source tokenization preserving marked forms and explicit foreign/vocal routing under D46. D45 defers video synchronization. Source annotations were reviewed for the trial; automatic language/variant recognition remains unimplemented, without introducing a mandatory human approval gate. No linguistic completeness is inferred from successful preparation.

2026-12-03: the old coordinator, generic runner, formatter/tokenizer and session cache were removed after replacement unit coverage was added. `SongOrchestrator` is the current entry point; six unreplaced AI enrichers and JSON services remain internal legacy components. All 78 new unit tests and the focused type check pass. See the [retirement map](../../lib/pipelines/ContentProcessingPipeline.md) and [cleanup task](../tasks/legacy-cleanup-unit-tests.md).

Everything under the legacy/historical headings below describes earlier implementation or decisions, not a current callable coordinator or current retention policy.

2026-12-04: the inspector now runs [Apertium and local UniMorph](../../lib/linguistics/README.md) over prepared eligible forms. A later same-day [lemma expansion](../tasks/lemma-paradigm-expansion.md) stages Apertium discovery first, expands every discovered lemma/POS from UniMorph and uses reverse lookup only for unrecognized forms. Observed readings link to shared paradigms; expanded forms do not become song occurrences. Candidates retain ambiguity/provenance and do not enter the accepted dictionary or satisfy contextual topic/translation requirements. The core coordinator stays pure; full dictionary/provider integration remains pending.

2026-12-04 follow-up: `SongOrchestrator.prepareLexicon` now owns source preparation plus an injected non-AI morphology step. Strict Zod-derived result types validate tool identity, coverage and source/report correspondence. The inspector uses this path and exposes the full report separately from an allowlisted lexical candidate projection. These candidates remain unaccepted; contextual topics, translations and dictionary publication remain pending. Provider I/O stays in injected adapters. See [boundary verification](../tasks/morphology-contract-boundaries.md).

## Automatic lexical dictionary enrichment — 2026-12-04

The owner adopted Kaikki. `prepareLexicon(input, morphology, {dictionary})` now runs validated morphology followed by the injected dictionary provider and returns typed `dictionaryEvidence`. The temporary inspector always supplies `KaikkiDictionaryService`, so initial loads and replans include dictionary evidence automatically. Each provider retains memory caches across inspector runs. Failed/missing individual lookups remain explicit without losing successful data. Core calls without the dictionary dependency are explicitly morphology-only.

Source evidence is distinct from accepted dictionary snapshots and contextual readiness. The [integration task](../tasks/kaikki-flow-integration.md) and [provider note](dependencies/kaikki.md) document contracts, tests and limits.

## Historical legacy implementation — 2026-12-01

Verified on `codex/orchestrator-efficiency` by source inspection and network-blocked stored-data replay. This update supersedes the persistence/finalization claims in the historical inspection below; it does not establish live AI quality.

The eight enrichments remain in sequence. The orchestrator now separates batching, session checkpoints, vocabulary membership, validation and content assembly. Repeated eligible work is reused in bounded process memory (eight checkpoints / 16 MiB serialized snapshots), with an explicit fresh-run option. Tokenization processes distinct sentence content once; membership uses a set refreshed once per run. Batch defaults, prompts, AI configuration, provider calls, retries and timeouts are unchanged. Parallelism remains deferred because existing request/limiter behavior cannot safely support it without calling-layer changes.

Default processing writes nothing. Sentence/content payloads are never persisted by the orchestrator; optional vocabulary mode currently withholds nonempty words whose final stages cannot certify success. Historical data and separate legacy write-service methods remain intact. Sentences finalize only after translation and insight validation, and word errors are no longer blanket-finalized.

Only validated consecutive stages enter cache. Nonempty cognate/slang/grammar stages remain unverified and rerun, since default flags and swallowed errors cannot establish success. Their preexisting grammar schema/consumer mismatch is unresolved. All outputs still return; inspect metrics rather than assume completeness. Known-vocabulary replay reused eight stages; four-new-word replay reused five. Real AI quality, billing and latency were not measured.

See the [implementation guide](../../lib/pipelines/ContentProcessingPipeline.md) for options, limits and verification, and the [task](../tasks/orchestrator-efficiency.md) for delivery status.

## Planned architecture change — tool-first classification

Recorded 2026-12-01, not implemented: [D15/D16](decisions/classification-first-enrichment.md) record replacement of the separate AI grammar-generation pass. The user-approved routing uses programmatic lemma/POS/feature analysis first, normalized to enums, with contextual AI help for uncovered/ambiguous cases and programmatic supported-form population. Reuse existing sentence translation analysis for necessary AI help rather than adding another compulsory call or reclassifying every known item. Original word/sentence/occurrence context is standard input; lexical alternatives and the selected contextual interpretation are separate outputs.

For example, `apretado` must retain supported verb-participle and adjective analyses, not one forced POS label. Persist canonical `haber`/`pensar` plus searchable `he`/`pensado` form analyses; the compound group and literal/natural sentence translations stay temporary. No durable translation cache is authorized. The existing explicitly selected source-excerpt browser cache exception remains unchanged.

Preserve all other required enrichments. Reconcile source coverage, unsupported/conflicting output, enum/ID validation and readiness before removing `GrammaticalEnricherStep`; classification alone is not complete grammar. This refines older programmatic-before-AI ordering without abandoning canonical dictionary reuse. The [implementation task](../tasks/classification-first-enrichment.md) is backlog only. At the time of that decision, runtime remained the eight-stage pipeline; it has since been retired as recorded above. No prompt/provider edits or AI calls were made for that decision. The historical sections below are not the new target architecture.

## Historical inspection — 2026-11-30

Verified by source inspection on 2026-11-30. No end-to-end AI job was run for this note; the flow below describes implementation, not verified output quality. Consult [development](development.md) for validation status.

## Purpose and boundaries

The orchestrator turns supplied Spanish text into structured learning material: translated sentences, learning insights, and reusable vocabulary with meanings and grammar. It accepts songs, book excerpts, and video transcripts with their metadata. It starts with text already supplied; it does not fetch YouTube captions, transcribe audio, or generate a personalized course. A YouTube reference in song metadata does not establish video ingestion.

The [ContentProcessingPipeline](../../lib/pipelines/ContentProcessingPipeline.md) validates input, runs eight ordered steps, then assembles and saves content. The [Pipeline runner](../../lib/pipelines/ContentProcessingPipeline.md) executes steps sequentially with stop-on-error enabled. Errors caught within an individual step do not necessarily stop the runner.

## Steps and AI use

| Stage | Product behavior | AI call? Why? |
| --- | --- | --- |
| Input validation | Check the supplied text and content metadata against the request schema. | No; schema validation. |
| 1. [Prepare sentences](../../lib/pipelines/ContentProcessingPipeline.md) | Normalize whitespace and case, split on sentence endings, assign IDs, and deduplicate repeated sentences while retaining the ordered references. | No; deterministic text processing. |
| 2. [Identify vocabulary](../../lib/pipelines/ContentProcessingPipeline.md) | Separate words, punctuation, and emojis, link tokens to sentences, and check stored vocabulary so new words can be enriched. | No; tokenization and storage lookup. |
| 3. [Translate sentences](../../lib/pipelines/steps/SentenceAIEnricherSteps.ts) | Produce literal and contextual English translations using instructions for the content type. | Yes; interpret meaning and generate translations. |
| 4. [Learning insights](../../lib/pipelines/steps/SentenceLearningInsightsEnricherStep.ts) | Add selected useful explanations and difficulty information. Instructions encourage meaningful grammar, idiom, and cultural insights rather than an explanation for every sentence. | Yes; select and explain learning opportunities. |
| 5. [Word meanings](../../lib/pipelines/steps/SensesEnrichmentStep.ts) | Enrich new words with distinct senses, English translations, and parts of speech. | Yes; generate lexical meaning information. |
| 6. [Cognates](../../lib/pipelines/steps/CognateAnalysisStep.ts) | Analyze similarities with English and false friends. | Yes; compare form and meaning. |
| 7. [Slang](../../lib/pipelines/steps/SlangDetectionStep.ts) | Flag vocabulary identified as slang. | Yes; classify informal usage. |
| 8. [Grammar](../../lib/pipelines/steps/GrammaticalEnricherStep.ts) | Add grammatical information by part of speech. | Yes; generate category-specific details. |
| Finalize and save | Assemble the content record and save sentences, content, and new tokens through the JSON write service. | No; state updates and persistence. |

Steps 3–8 use the AI provider through enrichment helpers and batching; six AI stages does not mean exactly six requests. Input size and batching affect the call count, and stages may skip empty inputs. See [AI configuration](../../lib/config/AIConfig.ts) and the [write service](../../lib/services/WriteDatabaseService.ts). Provider configuration is source evidence only, not evidence of current external model availability.

AI use here is an implementation choice. Dictionaries or linguistic tools could replace parts of meanings, cognates, slang, and grammar analysis; that alternative has not been implemented by documenting it.

## Intended reuse and retention behavior

Confirmed on 2026-12-01; this is product intent, not implemented behavior.

- The service does not maintain a song-processing history to decide whether a song can be skipped.
- Reuse sentence translations and insights while they remain available in the user’s current session. Once unavailable, process supplied lyrics again and regenerate sentence translations and learning insights with AI.
- Splitting text into sentences and words and looking up dictionary entries require no AI.
- Persist a shared dictionary of independent words and their enrichment. Reuse existing entries; request vocabulary AI enrichment only for missing words. If every word exists, there are no vocabulary AI calls, although sentence AI calls are still needed when sentence results are unavailable.
- Do not persist lyrics, sentence translations, insights tied to those sentences, or ordered word relationships that reconstruct songs on the service. Follow the [lyric retention decision](decisions/lyric-retention.md): page-memory reuse and explicitly owner-selected source-excerpt browser caching are allowed; durable sentence translations remain excluded.
- No human approval gate is required. Dictionary existence is a reuse rule, not proof that an entry is complete; the completion gap below remains a separate follow-up.

The current code still saves content and sentences and can append duplicate content records. The intended retention and reuse behavior requires future implementation; this note changes no runtime behavior.

## Product decision: automatic processing

On 2026-11-30, the user confirmed that processing should not require human approval. The existing flow has no editorial approval gate. Future completeness checks should be automatic rather than require a reviewer. Structural completeness cannot guarantee linguistic accuracy.

## Flagged follow-up: completion can overstate success

Status: flagged for later on 2026-11-30; no implementation requested or made in this documentation update.

Observed evidence:

- Senses enrichment can retain a token with an error state when enrichment is missing or fails.
- Slang detection can catch an AI batch error and return the original, unenriched batch.
- Finalization in `ContentProcessingPipeline.processText()` assigns `FINALIZED` to enriched sentences and tokens without a comprehensive check that all required enrichment succeeded. It spreads prior processing state, so an error may remain alongside the finalized stage.

Consequence: reaching finalization does not establish that the learning material is complete. Do not equate a finalized record with content ready for learners.

Proposed direction, not implemented: distinguish complete, partial, and failed results; define required output for each stage; validate coverage, identifiers, and expected structure before marking completion; preserve failure details and support retrying missing work. Optional learning insights should not automatically count as missing required output merely because a sentence has no selected insight.

Revisit when reliability work on the processing pipeline is scheduled. Agree the required-versus-optional enrichment contract before implementing completion checks. No human approval gate is required.
