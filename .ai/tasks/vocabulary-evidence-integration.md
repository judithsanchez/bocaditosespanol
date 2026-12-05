---
status: done
branch: codex/data-model-design
updated: 2026-12-04
---

# Vocabulary evidence integration

## Outcome and scope

Apply the existing source research/proposal to non-AI enrichment: local ELELex distributions matched by lemma/POS, focused raw/domain Zod contracts and inferred types, inspector tables, and explicit unknown states. Define future AI estimates separately; no AI calls, English-source scraping, automatic CEFR assignment, database writes or commits.

## Done when

- [x] Pinned source parsed and validated with ambiguous/invalid rows reported.
- [x] Shared orchestration and inspector expose lemma/POS evidence without contextual or sense claims.
- [x] Existing checks and focused synthetic/full-source validation pass.
- [x] Documents distinguish implemented evidence from pending estimates and user can rerun inspector.

## Current checkpoint

Installed the checksum-pinned public ELELex file in ignored logs. Added raw/domain Zod schemas and inferred types, conservative POS mapping, optional shared orchestration step and inspector tables. Future AI estimate contracts are separate; no AI/English proxy execution or level assignment. The owner confirms this is a noncommercial project. Source license/attribution is retained.

## Next step

Owner can restart the inspector, reload/process the song and open Spanish vocabulary evidence in a card/modal. The existing server was not restarted, preserving its in-memory results until the owner is ready.

## Research

[Vocabulary-level resources](../research/vocabulary-level-resources.md), [proposal](../knowledge-base/word-level-estimates.md).

## Verification

262 tests / 16 suites passed with network denied; strict typecheck and structural checks passed. Full public-file parse: 14,290 rows, one invalid row and 21 distinct excluded tag labels. Verified separate ver/venir and mujer noun/interjection matches; fuera verb and gabán noun stay NOT_FOUND. Fresh inspector compilation/startup and assets passed on an isolated port without song/provider calls; the temporary process was stopped. No live browser interaction or full-song reprocessing performed.

## Delivery

Local only; no commit/push requested.

## Attempts and findings

- The official simplified-tag YAML link returned HTTP 404. Used documented FreeLing categories with an explicit observed-tag allowlist; ambiguous labels remain excluded.
- One initial regression assertion inspected the first form, which was a display-only English token; corrected the assertion to identify ven by spelling. The complete suite then passed.

## Knowledge impact

Updated the existing source research/proposal, provider/domain contract indexes, linguistic runtime and inspector instructions. No Prisma migration or permanent word-level storage was introduced.
