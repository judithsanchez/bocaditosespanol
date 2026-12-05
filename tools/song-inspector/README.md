# Temporary song inspector

Local development UI using the non-AI pipeline. Verified 2026-12-05. No frontend framework, AI calls or database writer.

```bash
nvm use
npm run setup:morphology
npm run setup:vocabulary
npm run inspect:song
```

Open [Song lab](http://127.0.0.1:4318/). The server binds to loopback; POST requests require the matching origin and custom header. Stop with Ctrl+C. `SONG_INSPECTOR_PORT` optionally selects another local port. Recompile/restart after backend changes; reload for static UI changes.

## Word inspection

**Song sentences:** read the processed song, hover/focus a token for lexical meanings, select it to open the word card. Search highlights occurrences without removing sentences. Escape/Close restores focus.

**Word list:** exact case-insensitive search preserves accents, apostrophes and truncations. Meanings/grammar search includes all loaded word groups. Twelve cards render at a time; Show more expands the current filtered list. This limits DOM work, not available data.

Cards show:

- Lowercase written word, occurrence count and grammar-status pills. Original capitalization remains in the song lines.
- Reconciled display of identical grammatical readings with compact provider pills and original analysis strings. Known features are readable fields; unknown field names remain in a tooltip. This presentation join does not accept dictionary records.
- Every lexical dictionary sense, kept separate by entry/POS. Form/alias descriptions appear as reference pills beside grammar, not as English meanings. Duplicate headword forms are omitted from supplementary form lists.
- Highlighted song occurrences without routing controls, offsets or lookup IDs.
- Conjugation-table buttons only for available verb paradigms. Available noun/adjective paradigms are labeled Inflections. Unsupported and empty paradigms never produce form sections. Source tags and mapped grammar remain available by selecting a form.
- ELELex frequency/document tables where matching evidence exists. Measurement interpretation and source details are compact tooltips. Missing evidence never becomes a level estimate.

No accordion stack, JSON dumps, raw-report viewer, experimental lesson controls or repeated explanatory notices remain. Sources/attribution stay as pills, tooltips and footer links. `app.js` owns loading/search; `word-view.js` joins source evidence; `word-card.js` renders compact cards; `paradigm-view.js` renders form dialogs; `sentence-view.js` owns song previews and token modals.

## Retrieval and recovery

Initial load and Load song run source preparation, morphology, dictionary and vocabulary enrichment. LRCLIB 25101990 is fetched once per server session. Apertium receives deduplicated independent forms; UniMorph/ELELex use pinned local public files. Kaikki follows bounded independent lexical references. Opening cards/dialogs makes no requests.

The inspector uses at least 2 seconds for Node's connection-family attempt window, while provider request deadlines remain unchanged. A failed Kaikki connection is distinct from a missing entry. Failures use a 30-second minimum memory cooldown and honor a longer Retry-After response; Retry/Load song can request them again after that deadline. Successful/missing/skipped results continue to reuse memory caches. No automatic retry storm or persistent cache was added. [Provider limits](../../lib/linguistics/README.md).

## Data boundaries

Source text, occurrences, IDs, routing, native analyses, request diagnostics, complete reports and projected candidates stay in memory. No localStorage, IndexedDB, source export or source logging. Clear memory invalidates server/page caches. Browser/OS-managed session state is outside application guarantees. Public datasets and compiled code live in ignored logs; they contain no song reports.

The future [dictionary write contract](../../lib/contracts/dictionary/write.ts) is separate from the inspector response. It rejects raw diagnostics and occurrence fields. Canonical dictionary lemmas/spellings must be lowercase NFC. No runtime Prisma client, migration or accepted-dictionary writer exists. Source glosses are still evidence; semantic reconciliation/acceptance remains pending.

## Verification and removal

Run `npm run typecheck`, `npm run format:check` and `npm run check:structure`. Current evidence: [UI/data cleanup task](../../.ai/tasks/inspector-data-cleanup.md). Historical layouts remain in Git/task history, not parallel implementations.

Remove this directory, the inspect:song script and its tsconfig include when no longer needed. The shared pipeline remains independent. This UI does not implement product playback, video synchronization or contextual AI.

## English vocabulary fallback

ELELex misses are checked against pinned EFLLex through whole Kaikki lexical glosses and matching POS. Inspect `gabán` for `overcoat`: the table shows English frequencies and document counts, while Spanish level stays unassigned. Candidates retain dictionary entry/sense references; no contextual sense is selected. Setup installs both datasets. No AI calls or persistent song data are introduced.

## Clarification counts — 2026-12-05

Clickable counters and word-card reasons use the shared [reconciled report](../../lib/contracts/clarification/README.md), not empty accepted-dictionary matches. Counts overlap; minimum lexical evidence is not dictionary acceptance. Exact lemma/POS joins avoid assigning another reading’s gloss. Unresolved reference chains can remain gaps. No automatic sentence agreement checker or admin/AI issue-writing system exists yet.

The default AI clarification candidates view combines actionable reasons per written form without double-counting. It displays sentence context and links to full word details; it does not execute AI. Search is a single written-word substring search in the word/candidate lists. The source-processing diagram follows results instead of separating controls from results.
