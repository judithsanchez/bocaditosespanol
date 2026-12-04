---
status: done
branch: codex/data-model-design
updated: 2026-12-04
---

# Validate and integrate morphology boundaries

## Outcome and scope

Route non-AI morphology through the song orchestrator; use Zod-derived types for tool/report contracts and an explicit source-free candidate projection aligned with the Prisma design. Preserve raw evidence in the transient inspector. No AI or database migration/publication. The owner subsequently authorized a Git publication checkpoint on 2026-12-04.

## Done when

- [x] Tool outputs and reports are validated, including identity and coverage relationships.
- [x] Inspector uses the orchestrator morphology step; provider details stay outside the coordinator.
- [x] Only explicit lexical fields enter the candidate projection; unsupported readings stay inspectable and cannot become accepted facts automatically.
- [x] Prisma design, documentation, unit tests and type checks agree with these boundaries.

## Current checkpoint

Replaced handwritten result interfaces with inferred strict Zod types, validated adapters before caching and reports against source coverage, and routed inspector preparation through the coordinator. Explicit candidate projection excludes unsupported mappings and source-bearing fields. Existing Prisma fields match the retained lexical claims; schema comments clarify acceptance/JSON validation. No database writer or mandatory human gate was introduced.

## Next step

Scoped work complete. Meaning enrichment, canonical attached-pronoun mapping, automatic identity/acceptance reconciliation and Prisma persistence remain separate future work.

## Verification — 2026-12-04

- 161 tests / 17 suites pass with network denied; full strict TypeScript check passes. Tests cover malformed output, extra fields, foreign references, coverage, cache timestamps, projection privacy, cancellation, sanitized errors and Prisma POS parity.
- Prisma CLI 7.10.1 validates the existing design; no database/client/migration operation. UI JavaScript syntax and diff whitespace checks pass.
- Live selected-song API: 273 forms, 306 paradigms, no failed form/paradigm results; 3,743 unaccepted lexical candidates. Excluded reading counts: 7,453 unmapped; 3,286 with unmapped features; five multi-component; three internal/nonlexical labels. Raw evidence remains available.
- Repeat: zero new APy requests or local scans, 255 forms/306 paradigms reused. Zero AI calls and no dictionary/source persistence. Inspector exposes the candidate projection in Raw data and summarizes exclusions on Overview; HTTP and syntax verified for this follow-up, no new visual browser check claimed.

## Attempts and findings

Initial typecheck caught an unintended required version on lemma references; corrected before completion. Tests and live data confirm the separate source/report contracts. Shape validation cannot establish linguistic completeness; clitic-native display remains separate from canonical dictionary mapping.

## Research

Reuse [morphology findings](../research/spanish-morphology-tools.md); no new external conclusions.

## Knowledge impact

Updated [orchestration knowledge](../knowledge-base/orchestrator.md), [schema knowledge](../knowledge-base/concrete-data-schema.md), runtime guides and the private sanitized operational runbook. Existing research reused; no new external-source claims.

## Delivery

Owner authorized committing and pushing the accumulated refactor, contracts, tests, documentation and temporary inspector on 2026-12-04. The inspector remains isolated in `tools/song-inspector/`; runtime logs, datasets, credentials and generated output stay excluded. Target branch: `codex/data-model-design`. Git history/remote verification establish publication separately from merge or deployment.
