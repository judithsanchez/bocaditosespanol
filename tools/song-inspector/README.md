# Temporary song inspector

Disposable developer UI, verified 2026-12-04. No frontend framework or new dependency installed. Uses the current non-AI song pipeline, not a mock of future analysis.

```bash
nvm use
npm run setup:morphology
npm run inspect:song
```

Open [Song lab](http://127.0.0.1:4318/). Stop with Ctrl+C. If needed, set `SONG_INSPECTOR_PORT` before starting. The server binds only to `127.0.0.1`; POST requests require its exact origin and a custom header. It fetches only LRCLIB record 25101990, once per server-memory session, with a timeout. Reloading the UI reuses that response. Clear memory removes server/page references and morphology cache; Load song fetches and analyzes again after clearing. Apertium receives sorted unique standalone forms through anonymous APy requests; UniMorph reads a pinned local public dataset. See [morphology setup, provenance and limits](../../lib/linguistics/README.md).

## Inspect and experiment

- Overview: preparation path, occurrence/counting totals, frequency chart and written-feature filters.
- Words: searchable occurrences, exact source/sentence spans, preserved apostrophes/truncation marks, annotation routing and dictionary lookup IDs. Click a form for details and change its display-only reason in memory.
- Morphology: candidate lemmas/POS/features, source versions, raw tags, unsupported evidence and per-source failures. Filter unknown/marked forms separately; word details also expose these results.
- Lemmas: select an entry for a conjugation grid matching the owner's reference: pronouns down rows, tenses across columns, separate Indicativo/Subjuntivo/Imperativo tables, and nonfinite forms above. Attached-pronoun forms use matching conjugation grids below, with a selector for attached-pronoun features. Nonfinite/unspecified forms use attached-pronoun rows and form-type columns so no verb subject is invented. Other records remain separately inspectable. Click a form for every original analysis. Missing cells stay empty (—); no forms or irregularity highlighting are invented. Search the main tab by lemma name.
- Sentences/passages: original text and boundaries, word counts and retained/duplicate blocks.
- Work plan: unresolved forms, occurrence counts, selected input and experimental excerpt limits.
- Grammar topics: all 69 definitions and honest pending/null results. Try a topic focus to see the missing-analysis handoff.
- Raw data: full morphology report, complete LRCLIB response, source, lookups, annotations, catalogue plans/results, lesson plan, dictionary snapshot and topic definitions.
- Database tools: viewer guidance and the distinction between transient output and persistent records.

Initial annotations reproduce only the reviewed English count-in and first vocalization in this selected record. They are not a general language detector. Load song restores these defaults and policy limits. The empty replacement-schema dictionary is explicit: historical JSON has not been migrated, consulted or treated as accepted new-schema evidence. Tool POS/features are proposals; no meanings, translations or contextual grammar detections are invented. “Forms missing accepted dictionary entries” is distinct from morphology coverage. Experimental lesson selection is mechanical, not proof of teaching quality.

## Retention and limitations

Source-bearing payloads stay in process/page memory. HTTP responses use `no-store`; there is no localStorage, IndexedDB, file export or source logging. CSP confines the page to local assets/API. Compiled JavaScript goes into ignored `logs/song-inspector/.build`; it contains code only. Nothing writes to application data or a database. No AI client is imported or invoked.

This is a local development aid, not a production ingestion service. Closing the tab clears page references; stop the server to dispose its response. Browser/OS-managed session state is outside the application's storage guarantees. The inspector does not implement the product UI, YouTube playback or synchronization.

To remove later: remove this directory, the `inspect:song` package script and `tools/song-inspector/**/*.ts` from tsconfig. Optional compiled output is under the ignored logs directory. The core song pipeline is independent of this UI.

## Database viewers

Checked 2026-12-04 against official sources:

| Tool | Appropriate use | Current prerequisite |
| --- | --- | --- |
| [DBeaver Community](https://dbeaver.io/) | Free SQL/data editor; explore records and [relationship diagrams](https://dbeaver.com/docs/dbeaver/ER-Diagrams/) | A real database connection; no replacement database is populated yet |
| [Prisma Studio](https://www.prisma.io/docs/studio) | Simpler browser interface to browse/edit rows in PostgreSQL, MySQL or SQLite | A database connection; a draft schema does not supply records |

Recommend DBeaver for the user's SQL/relationship exploration and this inspector for transient preparation charts. Neither viewer has been installed or connected. No database provisioning or migration was requested. Relationship diagrams describe tables/foreign keys; word-frequency charts describe computed processing results. Recheck the installed Prisma CLI version before choosing a Studio command; current documentation distinguishes CLI versions.

## Verification

Full checks: `npm test -- --runInBand` (141 passing tests, 16 suites, network denied) and `npm run typecheck` (pass). Three inspector unit cases cover complete output, validated annotation changes and pending topic focus. Browser checks cover the selected live song, marked-form filtering, word details, annotation reprocessing and topic selection. Morphology rerun: 241 analyzed, 14 unknown, 13 marked and five display-only forms; no overall failed forms. The Apertium-first follow-up expanded 306 lemma/POS entries into 10,374 available forms / 14,210 configurations. Lemma links, details and pagination were verified in the browser. Unsupported native configurations remain visible. See the [inspector task](../../.ai/tasks/song-inspector.md) [morphology task](../../.ai/tasks/non-ai-morphology-integration.md), and [lemma expansion task](../../.ai/tasks/lemma-paradigm-expansion.md).

2026-12-04 table display follow-up: owner clarified that tables should organize grammatical categories under each lemma, rather than primarily list technical tags. The presentation helper groups every source record by verb form/mood/tense and separates verb features from pronoun-tag segments. Records without source verb-form tags remain “Forma verbal no especificada”; they are not guessed from spelling. Original analysis and all converted/unknown fields remain available per row. The [UniMorph schema](https://unimorph.github.io/doc/unimorph-schema.pdf) and [Spanish-specific labels](https://github.com/unimorph/spa) support the display glossary. This UI grouping does not modify canonical backend grammar or accept dictionary facts.

Checks for the final display: 145 tests across 17 suites pass with network denied; full typecheck and UI syntax checks pass. New cases cover verb/pronoun feature separation, nonfinite and tense grouping, record coverage and missing source features.

Browser verification: `ver` retains all 176 source configurations across 16 grammatical tables. Infinitive/gerund/participle sections and subjunctive tense tables render with separate person, number, formality and attached-pronoun columns. Section filtering and restoring all sections were exercised. No AI calls or source persistence were added.

Screenshot refinement, 2026-12-04: replaced the per-tense row lists with pronoun-by-tense matrices. Formal second-person source records join the usted/ustedes rows; duplicate spellings render once per cell while all source analyses remain accessible. Tú/vos share a labeled row because this snapshot's tags do not reliably distinguish them. No regional form generation or irregularity inference was added. All 148 tests in 17 suites pass with network denied; full typecheck and JavaScript syntax checks pass.

Attached-pronoun refinement, 2026-12-04: replaced the remaining flat attached-form list with conjugation matrices and a pronoun-feature selector. Finite grid rows use verb person/number; nonfinite and source-incomplete records use a separate grid labeled by attached-pronoun features. Accusative/dative alternatives and every source record remain inspectable. All 151 tests / 17 suites pass with network denied; full typecheck and JavaScript syntax checks pass.

## Validated morphology path — 2026-12-04

Processing uses `SongOrchestrator.prepareLexicon`; the inspector no longer calls the morphology service directly. Raw data → `morphology` retains full transient evidence; Raw data → `morphologyCandidates` shows the conservative source-free projection and exclusion counts. Overview summarizes this distinction. Candidates remain unaccepted and do not populate the empty dictionary. Prisma remains a validated design, with no database/client/migration integration.

The selected-song API passed the new contracts and repeated without new requests/scans. Final validation is recorded in the [boundary task](../../.ai/tasks/morphology-contract-boundaries.md).

The temporary development tool is intentionally versioned under `tools/song-inspector/`. Its generated build, downloaded dataset and local logs remain ignored; source-bearing processing results stay in memory. The folder can be removed using the instructions above when the inspector is retired.
