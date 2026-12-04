# Temporary song inspector

Disposable developer UI, verified 2026-12-04. No frontend framework or new dependency installed. Uses the current non-AI song pipeline, not a mock of future analysis.

```bash
nvm use
npm run setup:morphology
npm run inspect:song
```

Open [Song lab](http://127.0.0.1:4318/). Stop with Ctrl+C. If needed, set `SONG_INSPECTOR_PORT` before starting. The server binds only to `127.0.0.1`; POST requests require its exact origin and a custom header. It fetches only LRCLIB record 25101990, once per server-memory session, with a timeout. Reloading the UI reuses that response. Clear memory removes server/page references and morphology cache; Load song fetches and analyzes again after clearing. Apertium receives sorted unique standalone forms through anonymous APy requests; UniMorph reads a pinned local public dataset. See [morphology setup, provenance and limits](../../lib/linguistics/README.md).

## Inspect and experiment

One searchable list, grouped by written form in first-appearance order. Casing variants share a card; accents, apostrophes and truncated endings remain distinct. All occurrences and their individual routing are retained.

- Search spelling, candidate lemmas, English glosses or grammar features. Search covers linked fetched dictionary evidence, not the entire expanded conjugation dataset. Clear search to restore the full list; there is no pagination.
- Each card shows mapped grammar alternatives and every available dictionary sense, kept separate by entry/POS and source group. Base-word/reference meanings are labeled as linked evidence, not the selected meaning of the occurrence.
- Expand occurrences for source context, exact offsets, lookup fields and reviewed routing controls.
- Expand original grammar for raw tags, source versions, unsupported analyses and failures; expand lexical candidates for the conservative projection.
- Expand each lemma's conjugations/forms for pronoun-by-tense matrices, nonfinite forms and attached-pronoun tables. Click any form for its original analyses. Missing cells remain empty; no forms or irregularity labels are inferred.
- Dictionary source details include provenance, sense IDs, native tags, references and supplementary forms. References expand inline with cycle protection.
- Whole-song processing details below the list retain every report section, mechanical sentence/passage boundaries, pending topics and experimental planning controls.

Large tables/raw payloads build only when opened. The old tabs, pagination and side pane have been removed. `word-view.js` joins existing evidence for presentation only; it performs no requests or backend classification.

Initial annotations reproduce only the reviewed English count-in and first vocalization in this selected record. They are not a general language detector. Load song restores these defaults and policy limits. The empty replacement-schema dictionary is explicit: historical JSON has not been migrated, consulted or treated as accepted new-schema evidence. Tool POS/features are proposals; no meanings, translations or contextual grammar detections are invented. “Forms missing accepted dictionary entries” is distinct from morphology coverage. Experimental lesson selection is mechanical, not proof of teaching quality.

## Retention and limitations

Source-bearing payloads stay in process/page memory. HTTP responses use `no-store`; there is no localStorage, IndexedDB, file export or source logging. CSP confines the page to local assets/API. Compiled JavaScript goes into ignored `logs/song-inspector/.build`; it contains code only. Nothing writes to application data or a database. No AI client is imported or invoked.

This is a local development aid, not a production ingestion service. Closing the tab clears page references; stop the server to dispose its response. Browser/OS-managed session state is outside the application's storage guarantees. The inspector does not implement the product UI, YouTube playback or synchronization.

To remove later: remove this directory, the `inspect:song` package script and `tools/song-inspector/**/*.ts` from tsconfig. Optional compiled output is under the ignored logs directory. The core song pipeline is independent of this UI.

## Verification

Full checks: `npm test -- --runInBand` (141 passing tests, 16 suites, network denied) and `npm run typecheck` (pass). Three inspector unit cases cover complete output, validated annotation changes and pending topic focus. Browser checks cover the selected live song, marked-form filtering, word details, annotation reprocessing and topic selection. Morphology rerun: 241 analyzed, 14 unknown, 13 marked and five display-only forms; no overall failed forms. The Apertium-first follow-up expanded 306 lemma/POS entries into 10,374 available forms / 14,210 configurations. Lemma links, details and pagination were verified in the browser. Unsupported native configurations remain visible. See the [inspector task](../../.ai/tasks/song-inspector.md) [morphology task](../../.ai/tasks/non-ai-morphology-integration.md), and [lemma expansion task](../../.ai/tasks/lemma-paradigm-expansion.md).

2026-12-04 table display follow-up: owner clarified that tables should organize grammatical categories under each lemma, rather than primarily list technical tags. The presentation helper groups every source record by verb form/mood/tense and separates verb features from pronoun-tag segments. Records without source verb-form tags remain “Forma verbal no especificada”; they are not guessed from spelling. Original analysis and all converted/unknown fields remain available per row. The [UniMorph schema](https://unimorph.github.io/doc/unimorph-schema.pdf) and [Spanish-specific labels](https://github.com/unimorph/spa) support the display glossary. This UI grouping does not modify canonical backend grammar or accept dictionary facts.

Checks for the final display: 145 tests across 17 suites pass with network denied; full typecheck and UI syntax checks pass. New cases cover verb/pronoun feature separation, nonfinite and tense grouping, record coverage and missing source features.

Browser verification: `ver` retains all 176 source configurations across 16 grammatical tables. Infinitive/gerund/participle sections and subjunctive tense tables render with separate person, number, formality and attached-pronoun columns. Section filtering and restoring all sections were exercised. No AI calls or source persistence were added.

Screenshot refinement, 2026-12-04: replaced the per-tense row lists with pronoun-by-tense matrices. Formal second-person source records join the usted/ustedes rows; duplicate spellings render once per cell while all source analyses remain accessible. Tú/vos share a labeled row because this snapshot's tags do not reliably distinguish them. No regional form generation or irregularity inference was added. All 148 tests in 17 suites pass with network denied; full typecheck and JavaScript syntax checks pass.

Attached-pronoun refinement, 2026-12-04: replaced the remaining flat attached-form list with conjugation matrices and a pronoun-feature selector. Finite grid rows use verb person/number; nonfinite and source-incomplete records use a separate grid labeled by attached-pronoun features. Accusative/dative alternatives and every source record remain inspectable. All 151 tests / 17 suites pass with network denied; full typecheck and JavaScript syntax checks pass.

## Validated morphology path — 2026-12-04

Processing uses `SongOrchestrator.prepareLexicon`; the inspector no longer calls the morphology service directly. Whole-song processing details → `morphology` retains full transient evidence; Whole-song processing details → `morphologyCandidates` shows the conservative source-free projection and exclusion counts. Word cards expose the corresponding candidates separately. Candidates remain unaccepted and do not populate the empty dictionary. Prisma remains a validated design, with no database/client/migration integration.

The selected-song API passed the new contracts and repeated without new requests/scans. Final validation is recorded in the [boundary task](../../.ai/tasks/morphology-contract-boundaries.md).

The temporary development tool is intentionally versioned under `tools/song-inspector/`. Its generated build, downloaded dataset and local logs remain ignored; source-bearing processing results stay in memory. The folder can be removed using the instructions above when the inspector is retired.

## Kaikki dictionary enrichment — adopted 2026-12-04

**Load song** runs source preparation, Apertium/UniMorph and Kaikki enrichment in one request. The initial page load does the same automatically. Progress appears above the list; subsequent loads/replans reuse the provider's memory cache. There is no separate dictionary action or trial route. All English glosses, source labels and references arrive with the word cards. Whole-song processing details → `dictionaryEvidence` exposes the full report.

The adopted [KaikkiDictionaryService](../../lib/linguistics/KaikkiDictionaryService.ts) lives in the shared backend. `SongOrchestrator.prepareLexicon` invokes the injected dictionary provider after validated morphology, using the eligible observed spellings and every discovered lemma. [Zod contracts and inferred types](../../lib/contracts/dictionary-evidence-contracts.ts) validate selected evidence fields; the coordinator checks seed coverage before returning them. The inspector always supplies the provider. Core callers may omit it for explicitly morphology-only preparation, in which case `dictionaryEvidence` is null.

English definitions and form descriptions remain `englishGlosses`, separate from accepted `englishTranslations`. Adopting the source does not choose a contextual sense or publish dictionary entries. Every sense/POS, source label, reference and unknown result remains inspectable. Supplementary dictionary forms do not replace the Apertium/UniMorph tables. Individual missing/failed lookups retain successful results.

Requests use the public postprocessed word files from Kaikki's Spanish dictionary extracted from **English Wiktionary**. This route is deprecated and unsuitable as the adopted import path; maintained raw-dump parity remains unevaluated. At most two requests run concurrently, with pacing, timeout, a 2 MB per-response limit, no redirects/retries, a 600-word run limit and at most three reference hops. Cycles and non-atomic targets are not recursively expanded. Unqueried seed words and unfollowed references remain explicit. Exact accents/apostrophes are preserved; observed lookup seeds are case-folded consistently with morphology, so capitalization-sensitive entries may be missed. No typo, truncation or elision repair is inferred.

Only selected dictionary fields enter memory. Examples, quotations, media and etymology prose are discarded. Each retrieved result carries source/attribution links, retrieval time and a content checksum; record/sense keys are local to that retrieved version, not durable dictionary identities. The interface links Kaikki, English Wiktionary and CC BY-SA 4.0 and states the projection changes. Production attribution/refresh reconciliation remains part of any future adoption.

Cache: at most 1,200 lookup results, cleared by **Clear memory** or server restart. Nothing is saved to disk, logged as source content or written to the accepted dictionary. Source and tool data stay transient. No credentials, AI calls, new dependency or bulk download. See the [integration task](../../.ai/tasks/kaikki-flow-integration.md) for current checks and the [historical trial](../../.ai/tasks/kaikki-dictionary-trial.md) for initial measurements.

Historical trial verification (2026-12-04): 171 tests / 18 suites pass offline; strict typecheck and JS syntax pass. Selected-song trial: 453 lookups, 416 found, 31 missing, six skipped, zero failures; 654 source entries and 1,468 lexical gloss senses. First run used 447 requests; repeat used none. Browser verified tables, search, form targets and links from existing lemma results. Narrow panes use horizontally scrollable sense tables. No adoption or accepted translation yield is implied.

Historical navigation refinement (superseded by the unified list): Overview, Words, Meanings (trial), Word grammar and Conjugations & forms are the primary views. Sentence units, Passage blocks, Remaining work, Grammar topics (pending) and Raw data are grouped under Processing details. Each view explains its scope. Removed the Database tools view and viewer recommendations at the owner’s request; no database tool was installed. Historical research remains as a record, not a current recommendation.

Navigation checks: JavaScript syntax and diff checks pass. Browser verified the collapsed processing group, Remaining work, renamed Meanings view, dictionary search/detail navigation and absence of Database tools. No browser console errors. Backend processing was unchanged; full backend tests were not rerun for this presentation-only edit.

## Unified list verification — 2026-12-04

175 tests / 19 suites pass with network denied; full strict typecheck and both UI helper syntax checks pass. Four synthetic join regressions cover case/Unicode grouping, punctuation and routing preservation, ambiguous lemmas, separate senses/POS, cycle-safe references, candidate joins and input immutability. See the [unified inspector task](../../.ai/tasks/unified-word-inspector.md) for live browser verification.

Live unified-list browser check: 273 cards preserve all 680 occurrences; dictionary enrichment adds 453 lookup results in place. Verified `acá` meanings alongside grammar, English-meaning search, inline source details, `ven`'s two lemma alternatives and `ver` conjugation/attached-pronoun tables. Full list restored with dictionary evidence loaded. No page overflow at the narrow viewport and no browser console errors.

Automatic-flow verification (2026-12-04): 178 tests / 19 suites pass offline; strict typecheck and syntax/diff checks pass. Initial browser loading includes all 453 dictionary lookups / 654 source entries without a separate action. Repeat Load song reuses all 453 results with zero dictionary requests. No failed dictionary lookups or browser errors in this run.
