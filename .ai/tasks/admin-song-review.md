---
status: done
branch: master
updated: 2026-12-06
---
# Per-song admin word review

Build a green word inspector reachable from the admin panel, one saved review per song with current processing status. Persist run snapshots in PostgreSQL independently of the latest local runner. Allow owner to classify an occurrence group as English or link it to an accepted Spanish form; preserve exact source and contexts, reapply corrections on later runs. No automatic AI or global alias creation from contextual decisions. Verify live UI, persistence and validation; no tests or commit requested.

## Verification

Additive migration applied; three available historical snapshots imported with exact occurrence-to-source checks. List and individual endpoints show La Perla 1 review, DtMF 0, Pedro 0. Browser verified green list/detail, context, search/filter controls and English action selected but not submitted for masterpiece. Re-saving the existing DtMF f- → fotos decision returned 200 and persisted across readback; foreign Origin returned 403. New completed LRCLIB runs save snapshots automatically. Latest-run status updates after review of that same run. Typecheck/build/structure passed; no tests or AI. No commit requested.
