# Temporary song inspector

Disposable developer UI, verified 2026-12-04. No frontend framework is used. Uses the current non-AI song pipeline, not a mock of future analysis.

```bash
nvm use
npm run setup:morphology
npm run inspect:song
```

Open [Song lab](http://127.0.0.1:4318/). Stop with Ctrl+C. If needed, set `SONG_INSPECTOR_PORT` before starting. The server binds only to `127.0.0.1`; POST requests require its exact origin and a custom header. It fetches only LRCLIB record 25101990, once per server-memory session, with a timeout. Reloading the UI reuses that response. Clear memory removes server/page references and both provider caches; Load song fetches and analyzes again after clearing. Apertium receives sorted unique standalone forms through anonymous APy requests; UniMorph reads a pinned local public dataset. See [morphology setup, provenance and limits](../../lib/linguistics/README.md).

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

## Automatic enrichment

Initial page load and **Load song** run source preparation, Apertium/UniMorph and Kaikki in one request. Replans reuse provider memory caches. There is no separate dictionary-trial action. Whole-song processing details exposes the full `morphology`, `morphologyCandidates` and `dictionaryEvidence` reports.

The shared [song coordinator](../../lib/pipelines/song/README.md) validates source/report correspondence. Word cards show every independent dictionary sense and linked base-word evidence alongside grammar. Source glosses remain separate from accepted English translations. No contextual sense selection, dictionary publication or AI analysis is implied.

Conjugations use pronoun-by-tense matrices, with nonfinite sections and attached-pronoun filters. Formal second-person forms share usted/ustedes cells with third-person forms. Tú/vos share a labeled row where the source cannot distinguish them. Native/unmapped analyses remain inspectable; missing forms and irregularity highlights are not invented.

The current Kaikki hosted postprocessed route is deprecated. Maintained raw-dump parity and a production import path remain separate work; see [provider limits](../../.ai/knowledge-base/dependencies/kaikki.md). Successful evidence remains visible when individual lookups fail.

## Verification and history

Run `npm test -- --runInBand tools/song-inspector`, `npm run typecheck` and `npm run format:check`. The [project README](../../README.md#validation) records current full-suite results. Rendering tests cover searchable word cards, grammar grids, native evidence and complete report preparation using synthetic data.

Historical screenshots, sample counts, navigation iterations and test baselines are preserved in the [inspector](../../.ai/tasks/song-inspector.md), [unified list](../../.ai/tasks/unified-word-inspector.md), [lemma tables](../../.ai/tasks/lemma-paradigm-expansion.md) and [Kaikki integration](../../.ai/tasks/kaikki-flow-integration.md) tasks. They do not describe additional current tabs or installed database tools.
