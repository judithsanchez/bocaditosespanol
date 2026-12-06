---
status: done
branch: master
updated: 2026-12-05
---
# Owner token corrections

Apply explicit owner decisions to the current DtMF run: reusable le-apostrophe association to le; English movie/sunset excluded in this source; interrupted f- completed to fotos only at the confirmed source occurrence. Preserve raw lyrics, existing AI evidence and prior snapshot. No new AI or tests. Verify DB readback, run counts, dictionary non-reuse of f-, typecheck/build. Scope excludes general review UI and automatic language decisions from free-text AI explanations.


## Verification

Additive migration deployed and Prisma generated. Typecheck and structure checks passed; no tests. Applied three exact-source correction rows and one accepted reusable spelling association, retaining superseded proposals and the previous private result snapshot. Corrected run: 202 READY, 14 NAME, 0 REVIEW, 0 RETRY, 2 excluded occurrences. Database lookup resolves le-apostrophe but does not resolve f-. Exact-source lookup applies one completion/two exclusions; a changed source applies none. Current snapshot reprojected without AI or provider calls. New-run pipeline reads the same correction table before enrichment. No commit/push requested.

## Full rerun verification — 2026-12-05

Owner requested a full rerun of LRCLIB 31136640. Completed READY: 202 ready, 14 names, zero review/retry/errors, two foreign-language occurrences excluded. Both le-apostrophe and f- resolved automatically; f- retains standard form fotos. 175 forms bypassed enrichment via database/owner resolution; 41 went through processing. Reused 29 cached identity items and three cached lexical items; no fresh AI calls. This verifies the live pipeline rather than only snapshot reprojection.

## Reading-screen follow-up — 2026-12-05

The token runner had saved dictionary results and song metadata but not the admin lyric revision, so DtMF activity returned NOT_READY. Added AdminLyricRepository and wired LRCLIB processing to save its validated immutable source independently of translations. Backfilled the completed in-memory source: 59 sentences; repeated save was idempotent; activity endpoint now returns 200/NOT_RUN. Typecheck and structure checks passed. No new AI or tests. Restarted the idle runner to load the fix.

## Release verification — 2026-12-05

Owner requested commit/push and DB verification. All live admin health/catalogue/dashboard/dictionary lookup/LRCLIB search endpoints returned 200; paginated activity reads covered 76 Pedro sentences and 59 DtMF sentences. DB readback confirmed 610 dictionary entries, three scoped corrections, accepted le-apostrophe link and DtMF YouTube ID. A source write using explicit sentence spans added a revision with new sentence IDs; repeated identical save reused that revision without adding rows. Existing revisions and translations preserved. DtMF translation remains NOT_RUN; Pedro remains NEEDS_REVIEW. Typecheck, production build, formatting and structure checks passed; no tests or AI invoked.

## Explicit admin configuration — 2026-12-06

Owner requested explicit development environment and automatic admin lyric saving. Added server-only APP_ENV=dev and APP_MODE=admin configuration, validated with shared Zod/inferred type. Local .env updated without exposing or tracking secrets. Token runner and translation CLI require dev/admin before write workflows; learner mode rejected in focused validation. This is not production authentication. LRCLIB admin processing already saves the source before enrichment; verified DtMF has saved full lyrics and 59 sentence spans. Typecheck/structure checks passed. Restarted idle runner; no new AI calls. Owner requested commit and push for this configuration follow-up.
