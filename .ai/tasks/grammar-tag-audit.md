---
status: done
branch: codex/data-model-design
updated: 2026-12-04
---

# Documented grammar tag mappings

## Outcome and scope

Audit official Apertium/UniMorph documentation against Spanish source tags; extend focused Zod contracts and deterministic mappings, and expose unfamiliar tags for review. No AI classification, dictionary publishing, cache refactor or changes to unrelated vocabulary-level work.

## Done when

- [x] Reviewed provider tag inventories have documented meanings and explicit handling.
- [x] Supported missing grammar maps to validated canonical fields without mixing verb subjects and attached pronouns.
- [x] Unexpected or conflicting tags remain visible rather than silently accepted as complete.
- [x] Existing tests, typecheck and repeatable source-tag audit pass; limits are documented.

## Current checkpoint

Implemented Spanish mapping v2: focused provider tag inventories/raw grammar validation, canonical features and inferred literal TypeScript types, attached-pronoun isolation, conflicting/unrecognized tag reporting and an offline full-dataset audit. Canonical morphology lemmas/candidates use lowercase keys. Removed the stored spelling-derived usesMente field. Prisma continues storing validated grammar JSON; no runtime migration or generated client.

## Next step

Owner review. No tag-audit implementation remains; do not confuse mapped coverage with source accuracy. A future inspector restart loads the new backend but clears its memory cache; this task deliberately did not restart or reprocess the song. Cache reliability and semantic reconciliation remain separate pending work.

## Verification

2026-12-04: 256 tests / 16 suites pass with network denied; strict typecheck passes. Full checksum-verified UniMorph audit covers 1,196,245 rows, 34 tag tokens and 164 valid-row bundle patterns. All 164 map, 158 fully; 21 malformed source rows are excluded, and 6,446 rows with three questionable combined-gender tokens remain explicitly unresolved. No unfamiliar tag tokens occur in this pinned snapshot.

Official Apertium Spanish metadix has 69 declared symbols; inspected 476 right-side tag sequences, noting multi-unit sequences must not be treated as one component. Meaningful regressions cover combined agreement, subtype/degree, source conflicts, malformed/new tags, formal address, subjunctive variants, separate object agreement and exclusions from independent lexical candidates. Existing full checks include the modified inspector renderer.

## Attempts and findings

The initial guessed Apertium .dix URL returned 404; the repository tree identifies .metadix as the actual source. General UniMorph + means conjunction, so treating MASC+FEM as the Apertium mf alternative would be unsupported. Preserve it for review. Raw syntax/schema validation and full tag consumption do not establish correct linguistic meaning.

## Research

[Provider-tag research](../research/grammar-tag-mappings.md) will record sources and uncertainty.

## Knowledge impact

Updated provider guides, research, morphology README and Prisma JSON-contract annotation. Recorded the owner’s [word-mapping decisions](../knowledge-base/word-mapping-decisions.md) with unimplemented sense/AI work distinguished.

## Delivery

Local work; no commit or push requested. Private operational runbook updated but uncommitted because unrelated changes exist; learning capture queued for the same reason.
