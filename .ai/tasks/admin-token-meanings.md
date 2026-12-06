---
status: done
branch: master
updated: 2026-12-06
---
# Admin recorded tokens and meaning curation

## Outcome and scope
Expose recorded token details including contractions; provide live dictionary sense/translation ordering and reversible deletion in admin. Commit and push requested. Local only, no AI reruns or public deployment.

## Done when
- [x] Recorded al decomposition visible from reading activity.
- [x] Admin can inspect, prioritize, delete and restore senses and translations.
- [x] Additive migration applied; reads/reuse respect deletions and order.
- [x] Typecheck, formatting, structure, build and focused runtime checks recorded; committed and pushed.

## Current checkpoint
Implemented live sense/translation ordering, reversible deletion and restore; migrated local DB. Recorded tokens and contraction components are visible. Ordinary reads and dictionary reuse omit removals; historical snapshots remain explicitly separate.

## Next step
Owner can review the dashboard at localhost:4326/review.html. Commit/push delivery is recorded below.

## Verification
Node 20.19.0: typecheck, global format check, structure check and frontend build passed. Browser verified editor and al = a + el bubble. Live HTTP verified reorder, definition/translation delete and restore, exact restoration of probe data, and foreign-origin rejection. Dictionary reuse checked after removing every sense of an entry, then restored. No tests created or run per project policy.

## Research
Local source and saved run inspection; no external research required.

## Knowledge impact
Updated frontend, database, API and runner guides. Separate sanitized private operational note left uncommitted because that worktree has unrelated changes; project-learning capture queued for the same reason.

## Delivery
Owner requested commit/push on current master; remote was equal before this change. Local migration applied and services restarted. No production deployment. Commit/push authorized; Git history and the remote branch are the delivery evidence.
