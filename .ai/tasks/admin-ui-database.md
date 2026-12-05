---
status: done
branch: master
updated: 2026-12-05
---

# Connect the admin song UI to the local database

## Outcome and scope

Owner confirmed this frontend is for local administration. Replace synthetic fixtures with the existing local admin API, preserving the approved design and keyboard interactions. No AI runs, database writes, production deployment or unrelated UI redesign.

## Done when

- [x] Only database songs appear; mock JSON and loaders are removed.
- [x] All saved sentence pages, translations and optional explanations are reachable.
- [x] Word bubbles fetch saved dictionary meanings; unavailable data and request failures remain truthful.
- [x] Navigation, cancellation, both themes and phone/desktop layouts verified with the local database.
- [x] Typecheck, formatting, structure and build pass; current documentation reflects admin use.

## Current checkpoint

The song reader consumes the local admin API directly. Synthetic fixture files are deleted. All catalogue cursors and activity offsets are loaded, pinned to the source/run. Word bubbles load accepted saved senses lazily and paginate them, with cancellation and generation guards.

## Next step

Ready for owner use at http://127.0.0.1:4326/. No implementation work remains for this integration. Owner requested commit and push on 2026-12-05.

## Attempts and findings

2026-12-05: inspected route registry, database projections and frontend dependencies. Local admin health responds successfully. No service or database schema changes were required.

## Verification

2026-12-05, Node 20.19.0:
- Final typecheck, formatting, structure (182 Markdown files / 348 contract modules), build and git diff whitespace checks passed after the keyboard boundary refinement.
- Read-only API inspection: one saved song, 76 sentences in four pages, 30 explanations, 603 linked word occurrences; no missing translation records in this saved run. Source content was not copied into project records.
- Browser: real catalogue only; first/last navigation bounds and traversal through all 76 sentences; natural/literal/context switches and persistent selection; unavailable Context state; paged word meanings through page 27, boundary disabling and reopening at page 1; Enter/Escape/outside dismissal; Tab and Shift+Tab restore adjacent reading order.
- Desktop, 390×700 dark and 320×700 light inspected; representative sentence/support and meaning bubble fit without page scrolling. Viewport override reset. Browser error log empty.
- Cancellation checked by dismissing a newly opened word before completion; code guards cover stale routes and entries. Missing-source, empty and unavailable-translation handling inspected in code; private database records were not modified to manufacture cases.
- No tests, test files, external processing, database writes or production deployment.

2026-12-05 findings: real entries overflowed the old all-meanings bubble. Owner explicitly chose previous/next meaning arrows with a dismissal exception. Tab initially left the page without closing the bubble; fixed the boundary and verified focus returns to the adjacent word in both directions.

## Research

Existing API documentation and implementation; no external research needed.

## Knowledge impact

Updated frontend guide, architecture, design notes, API handoff and canonical project instructions to identify the admin-only live data source. Updated the sanitized personal-codex runbook locally. Project-learning capture “Keep asynchronous UI reads consistent during navigation” is queued because that repository has unrelated worktree changes.

## Delivery

Owner requested commit/push on 2026-12-05; no deployment. Concurrent LRCLIB admin-panel files and shared changes were preserved. Validation included the current combined worktree, but browser acceptance here covers the song reader only.
