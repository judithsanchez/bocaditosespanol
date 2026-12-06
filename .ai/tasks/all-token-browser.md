---
status: done
branch: master
updated: 2026-12-06
---
# Song-independent token browser

## Outcome and scope
Add All tokens navigation from admin and reviews, searchable paginated union of recorded token forms and dictionary forms/lemmas, recorded analyses and existing live meaning editor. No migration or AI processing.

## Done when
- [x] Navigation and searchable paginated browser verified.
- [x] Contraction analyses and component meaning editors accessible without selecting a song.
- [x] Typecheck, formatting, structure and build pass.

## Current checkpoint
Implemented and verified in the browser and local API. SQL uses parameterized search/cursor, distinct forms and bounded pages. Snapshot detail deduplicates occurrence-independent analyses and caps at 50 with a visible truncation notice.

## Next step
Available at localhost:4326/tokens.html via All tokens navigation.

## Research
Existing saved-run and dictionary schemas; no external investigation.

## Knowledge impact
Frontend and runner guides document navigation, coverage, pagination and historical analysis limits.

## Verification
Node 20.19.0 typecheck, format check, structure and build passed. HTTP probes verified distinct pagination, search, al decomposition and unknown-query rejection. Browser verified search, recorded contraction details and component meaning editor. No tests created or run.
