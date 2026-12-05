---
status: done
branch: codex/data-model-design
updated: 2026-12-04
---

# Temporary song inspector and database-viewer guidance

## Scope

Build a disposable local UI for all currently available preparation results for LRCLIB record 25101990. Inspect source, occurrences, boundaries, repetition, dictionary/work plans and pending grammar topics, with filters and charts. Allow in-memory display-only annotation experiments. No frontend product architecture, saved lyrics/excerpts, migrations or AI calls. Compare database viewers separately; no populated replacement database exists yet.

## Done when

- [x] Local inspector runs and the selected song can be inspected interactively.
- [x] Every current output is accessible; unavailable linguistic results are explicit.
- [x] Source-bearing responses stay in memory, no browser/disk caching or log payloads.
- [x] UI controls and backend validation checked; full existing checks remain passing.
- [x] Viewer comparison and run/remove instructions documented.

## Verification — 2026-12-04

Live selected-record inspection reproduced 680 occurrences, 650 counted words, 76 mechanical sentence units, 21 passage blocks, five reviewed display-only words and 268 unresolved forms against the explicit empty dictionary snapshot. All 69 grammar topics remain pending. No AI call or database write occurred.

Browser checks passed for marked-word filtering, context/details, annotation change (five to six skipped occurrences), restoring defaults, grammar topic focus returning NEEDS_TOPIC_ANALYSIS, raw dictionary output, memory clear and reload. Corrected a CSS hidden-state override and cleared the search when changing topic focus. Final tab remains on Overview with default annotations. Source-bearing snapshots were not written as fixtures or artifacts.

HTTP checks: static page 200/no-store, request missing origin/header rejected 403, unknown asset rejected, invalid policy 400 with a fixed source-free error. JS syntax checks and `git diff --check` pass. Pinned Node full offline tests: 114/114 across 15 suites; strict full TypeScript passes. Inspector code adds no dependency; build output is ignored code only.

## Research and knowledge

[Database viewer comparison](../research/database-viewers.md), [run/removal guide](../../tools/song-inspector/README.md), architecture/development indexes updated. Private operational note remains uncommitted because that repository has unrelated work. Learning capture queued for the same reason; no topic ID assigned yet.

## Next step

Use `npm run inspect:song` for disposable exploration. Database viewer installation/connection awaits an actual database; evaluated linguistic analysis, dictionary integration and AI steps remain separate. Nothing committed, pushed or deployed.
