# Non-AI linguistic evidence

Current implementation, verified 2026-12-04. Apertium discovers lexical readings, UniMorph expands lemma/POS paradigms, and Kaikki supplies dictionary evidence. These steps preserve alternatives independently of sentence context. They do not select contextual meanings, publish accepted dictionary entries or guarantee complete linguistic coverage.

## Setup and entry points

```bash
nvm use
npm run setup:morphology
npm run inspect:song
```

`MorphologyService` coordinates Apertium/UniMorph. `KaikkiDictionaryService` provides dictionary enrichment. `SongOrchestrator.prepareLexicon` invokes injected providers and checks source/report correspondence; the inspector supplies both. The core coordinator contains no network/filesystem client.

Setup downloads the public Spanish UniMorph dataset into ignored `logs/morphology/`. Revision: `b9655efb0e5ce0f99809badaa7f4e93017ab8430`; SHA-256: `7a165d4b44eb078d23964f3eee3813f5140c5df0ffab0143c806c562e67f8771`. Setup verifies the checksum and refuses to replace an unexpected file. Attribution accompanies the download. Missing or changed data produces an explicit failure.

## Processing flow

1. Deduplicate eligible standalone written forms while preserving accents. Explicit foreign/vocal spans stay visible but skip Spanish enrichment; marked apostrophe/truncation forms remain for review.
2. Analyze uncached forms with Apertium APy. Preserve every mapped alternative and native component; do not choose a reading from sentence context.
3. Deduplicate discovered lemmas by normalized spelling **and POS**. Retrieve matching UniMorph rows, retaining distinct configurations and unsupported native evidence.
4. Reverse-lookup forms with no mapped Apertium reading, including failed/unknown results. Expand rescued lemmas; a second scan includes dataset rows preceding their discovery.
5. Validate report coverage and project conservative lexical candidates. Gather Kaikki evidence for eligible observed forms and every discovered lemma, following bounded form/alias references.

Apertium receives sorted standalone forms in sequential batches of at most 40, with checked separators, a 15-second timeout and no automatic retry. No sentences, song identifiers or source order are sent. The public-beta model version is not exposed; it is a development integration.

UniMorph is a pinned local dataset, not a second exhaustive reading-discovery service for every recognized form. It covers nouns, verbs and adjectives; other POS receive explicit unsupported status. Expanded forms never become additional song occurrences.

## Validation and accepted data

[Provider contracts](../contracts/providers/README.md) contain raw Zod schemas, inferred types and upstream source references. Apertium tuples and UniMorph TSV columns validate before mapping. Coverage, separators, native tag parsing and dataset integrity remain adapter responsibilities. Streamed TSV rows are validated once before mapping; malformed rows are counted as exclusions.

[Shared morphology contracts](../contracts/morphology/README.md) validate components, tool results, paradigms and report counts before caching. Unknown features differ from not-applicable features. Unsupported tags and attached-pronoun configurations remain native evidence when canonical mapping is unavailable.

[Candidate projection](candidates.ts) retains only independent lexical identity/spelling, canonical grammar and programmatic provenance. It excludes unmapped readings/features, multi-component readings and nonlexical labels, and merges matching claims with their evidence. Candidates remain unaccepted; they do not meet dictionary word-readiness requirements. The future writer must reconcile identities and satisfy [dictionary write validation](../contracts/dictionary/write.ts).

Kaikki retains independent senses/POS, English glosses, labels, forms, references and provenance. Glosses are not automatically accepted translation equivalents. Unknown fields such as quotations, examples, media and etymology prose are discarded. Missing/failed lookups do not discard successful results. The current hosted postprocessed word route is deprecated; maintained raw-dump parity and a production import path remain pending. See [source limitations and adoption decision](../../.ai/knowledge-base/dependencies/kaikki.md).

## States

| Scope | States and meaning |
| --- | --- |
| Observed form | `ANALYZED`: mapped evidence exists; `UNKNOWN`: no candidate; `UNSUPPORTED`: only unmapped native evidence; `FAILED`: failure without a usable candidate |
| Routing | `REVIEW_MARKED_FORM`: written marks need interpretation; `DISPLAY_ONLY`: explicitly excluded from Spanish enrichment |
| Paradigm | `AVAILABLE`: matching source rows; `MISSING`: no matching rows in the snapshot; `UNSUPPORTED_POS`: outside dataset scope; `FAILED`: lookup/integrity failure |

None of these states certifies complete or linguistically correct coverage. Per-source failures remain visible even when another source succeeds.

## Memory, UI and verification

Morphology runs are serialized. Caches hold at most 10,000 forms and 1,000 lemma/POS results, including failures until clear/restart. Kaikki caches at most 1,200 lookups; request/traversal limits are documented in its [provider note](../../.ai/knowledge-base/dependencies/kaikki.md). Clearing invalidates in-flight cache ownership. Source-bearing reports, native evidence and excerpts remain in memory; no accepted dictionary or database writes occur.

The [inspector](../../tools/song-inspector/README.md) shows one searchable word list. Each card exposes occurrences, mapped/native grammar, lexical candidates, dictionary evidence and lemma conjugation tables. Missing features/cells are displayed without invented analyses.

Run `npm test -- --runInBand` and `npm run typecheck`. Current full-suite results are recorded in the [project README](../../README.md#validation); historical coverage measurements and implementation evidence live in the [expansion](../../.ai/tasks/lemma-paradigm-expansion.md), [boundary](../../.ai/tasks/morphology-contract-boundaries.md) and [provider-contract](../../.ai/tasks/provider-contracts.md) tasks.
