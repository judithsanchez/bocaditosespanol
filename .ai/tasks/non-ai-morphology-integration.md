---
status: done
branch: codex/data-model-design
updated: 2026-12-04
---

# Integrate non-AI morphology and rerun the selected song

## Scope

Owner requests actual grammar tools, not tokenization alone. Integrate Apertium Spanish morphology plus local UniMorph form lookup; normalize candidate features to canonical Grammar with source evidence and ambiguity. Add an inspector morphology view and per-word results. Run record 25101990 again, without AI or storing song source/occurrences. Analyzed candidates do not become accepted dictionary meanings or contextual grammar-topic detections.

## Done when

- [x] Real tool analyses appear in the inspector, including diente, oro and oscuros.
- [x] All eligible forms accounted for; unknown, marked, skipped, ambiguous, unsupported and failed states distinct.
- [x] Offline regression tests and full strict type checks pass.
- [x] Reuse, external request boundaries, source versions and remaining gaps documented.

## Findings

Apertium's public analyzer probe recognizes the three examples and preserves oro noun/verb ambiguity. It strips trailing marks, so source spellings must gate results. Homebrew has no lttoolbox formula; use bounded anonymous APy requests in this development integration rather than an unverified native installation. UniMorph is a pinned local public dataset. Only independent sorted forms go to APy, with no IDs, sentences or occurrence order.

## Next step

Scoped integration complete. Review candidate coverage/context separately before using these proposals as accepted dictionary facts; broader enrichment remains backlog.

## First live attempt — 2026-12-04

Apertium supplied candidates for 238 forms. UniMorph initially failed the scan because its checksum-valid upstream dataset contains 21 empty-form records (three-column checks alone missed these). Corrected the loader to exclude invalid records with an explicit rejected-row count while still requiring the pinned full-file checksum. Added a regression case; no malformed record becomes a lexical entry.

## Completion — 2026-12-04

Pinned Node: all 135 tests / 16 suites pass with network denied; full strict typecheck passes. Final live result: 241 analyzed, 14 unknown, 13 marked, five display-only unique forms; no overall failed/unsupported forms. First run used seven APy batches and one local scan; repeat reused 255 eligible forms with zero external requests/scans. Browser verified raw/normalized source details, including adjective agreement. No AI or database writes; all song-bearing results remain transient.

Owner-requested `ven` audit confirmed both Apertium readings survive mapping and UniMorph lacks the entire `venir` lemma in the pinned dataset. Recognition is not exhaustive grammar coverage; contextual choice stays pending. See [runtime guide](../../lib/linguistics/README.md) and [research follow-up](../research/spanish-morphology-tools.md). Setup, orchestrator, source and inspector knowledge updated. No commit, push, merge or deployment performed.

Owner clarified lexical scope: retain all supported possibilities and enrich their dictionary meanings independently of the current sentence. Contextual selection must not narrow this discovery stage. Current morphology already keeps alternatives; semantic enrichment remains pending.
