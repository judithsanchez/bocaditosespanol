---
status: done
branch: master
updated: 2026-12-06
---
# Reusable dictionary component groups

## Outcome and scope
Persist ordered token component groups in dictionary tables, migrate saved decompositions idempotently, and use shared resolution for learner/admin lookup, reading and processing reuse. No word-specific hardcoding, paid AI or public deployment. Commit and push requested.

## Done when
- [x] Additive schema migration and existing-data backfill applied.
- [x] Accepted groups resolve without song/source/run; contextual or ambiguous groups remain candidates.
- [x] New ordinary analyses persist groups; live meanings preserve curation.
- [x] Remove song-specific resolution fallback; verify API, UI, reuse and standard checks.

## Current checkpoint
Applied additive schema and idempotent backfill: 3 runs, 21 observations, 18 unique groups (13 accepted and 5 candidates). Shared dictionary lookup drives admin/learner APIs, live editors, activity and database-first reuse. Removed per-song component resolution. Future direct morphology groups persist after lexical import.

## Next step
Owner can refresh the dashboard and song activity. Candidate promotion UI remains outside this scope.

## Verification
Node 20.19.0 typecheck, format, structure and frontend build passed. Backfill rerun preserved counts. Live learner/admin APIs verified song-free al groups, matching component entry links, and candidate isolation. Dictionary-only reuse verified al/del/guardarlo groups without invented standalone entries; deleting every meaning of one component prevented READY reuse, then all probe mutations were restored. Future writer replay preserved counts. Browser verified al group/live editor and dictionary-backed reading popup. No tests created/run per owner policy.

## Knowledge impact
Updated database/API/frontend/runner guides. Durable implementation is documented in the database guide linked from the knowledge index. Private operational runbook and learning capture handled separately.
