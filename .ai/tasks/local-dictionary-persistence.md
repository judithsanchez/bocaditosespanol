---
status: done
branch: master
updated: 2026-12-05
---

# Local dictionary persistence

Create isolated local PostgreSQL, promote the existing Prisma design to runtime, validate projected writes with Zod, import processed lexical records and check persistent data before providers/AI. Preserve proposal/acceptance boundaries and original lyric spelling. No tests or destructive migration requested. Owner subsequently authorized commit and push.

Acceptance: generated client/types and additive migration; idempotent import; source-free lexical records; proposals cannot resolve new contexts as accepted aliases; a fresh input reuses accepted dictionary words without provider or AI calls; documentation and live verification.

Checkpoint: implementation started. Existing design lives under docs/design/song-model; no runtime Prisma dependency or database exists. Docker is installed but its daemon is unavailable; installing isolated local PostgreSQL through Homebrew.

## Completion evidence

2026-12-05: installed local PostgreSQL 17; isolated project cluster, Unix socket/peer authentication, no TCP. Prisma 7.10.1 generated and additive initial migration applied. Runtime schema is canonical; former design path points to it. Strict write contracts preserve mapped grammar and source gloss grouping; AI-only meanings/relationships remain candidates.

Imported 410 entries, 1424 senses, 4904 written forms, 6883 analyses and 21 recovery proposals. Repeated full-song imports left counts unchanged. Fresh input containing salar, salado, salada, mujer and ven resolved entirely from PostgreSQL with network, AI and file-cache callbacks disabled. First command-level probe had an incorrect passage-end value and correctly failed source validation; corrected to text.length.

Recovered-form reuse initially mistook available verb meanings for a missing recovered adjective; fixed by requiring the selected lemma/POS to have meanings before skipping source work. Final full-song run: 235 DB hits, 28 remaining forms processed, 252 ready, 8 names, 3 vocalizations, 0 review/retry. All AI results reused; no new AI calls. Browser shows DB reuse counts. Prisma migration status, typecheck, format, structural and diff checks passed. No test files or tests run.

Remaining scope: acceptance UI for AI proposals, production deployment, automated backups and unsupported nested enrichment writes. Existing reports/caches and unrelated UI work preserved. Owner subsequently authorized commit/push of the completed persistence work.
