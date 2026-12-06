---
status: done
branch: master
updated: 2026-12-05
---

# LRCLIB admin search and processing panel

## Outcome

Search LRCLIB from a local admin panel, compare recording metadata, select an exact record and explicitly start the existing token pipeline. Preserve approved visual tokens; no slogans/decorative additions, login, translation coupling or automatic AI runs from search.

## Acceptance

- [x] Validated lightweight v2 metadata search, debounced/cancellable UI and bounded TTL/LRU server cache with coalescing, sequential upstream requests and Retry-After cooldown.
- [x] Results show source title/artist/album/duration/lyric availability and saved metadata status; select a record and explicitly process it.
- [x] Reuse existing token runner with race-safe single-run guard, request idempotency and compact typed status; prevent duplicate submissions; poll only while needed.
- [x] Accessible responsive admin page using approved styles; loading/empty/error/retry and missing-service states.
- [x] Browser/live provider verification and type/build/format/structure checks; no tests or unrequested paid AI execution.
- [x] Document service commands, cache limits, source API and intentional retention. No commit requested.

## Evidence

Official https://lrclib.net/docs.txt checked 2026-12-05: v2 search is beta, metadata-only, at most 20 records and no pagination. Use identified sequential requests, honor upstream Retry-After. Fetch exact v1 record only for selected processing.

## Next

Implemented and locally available at /admin.html. Verified live LRCLIB search (10 recordings for Pedro Navajas), saved-record marker, selected-record metadata and processing control. Typecheck, frontend build and structure checks passed. Cached requests returned in 3–59ms; invalid short query returned 400; invalid run returned 400 and foreign Origin 403. Existing run restored as READY; no new AI or processing was triggered. Browser selection was also observed with the owner’s current query; it was left unchanged. Mobile-width layout inspected; no exhaustive device audit. No commit requested.
