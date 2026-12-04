---
title: Unified word inspector
status: done
updated: 2026-12-04
branch: codex/data-model-design
---

## Outcome

One searchable list of written forms with all available grammar, dictionary evidence, occurrences and lemma forms inline. Replace the separate tabs and detail pane. Keep large tables expandable, and whole-song diagnostics available below the list.

## Scope

Temporary inspector only. No AI, persistence, dictionary acceptance, new dependency or product UI. Preserve ambiguity and source provenance; do not infer missing grammar.

## Acceptance criteria

- One card per written form, preserving every occurrence, spelling mark and possible lemma.
- Search meanings and grammar as well as spelling; inspect all source fields and conjugation tables inline.
- Existing checks plus synthetic join regressions pass; selected-song browser verification.

## Current checkpoint

Replaced tab navigation, pagination and the side pane with 273 inline word cards. All 680 occurrences remain available. Loaded all 453 dictionary results into the same cards; original evidence, candidate projection and conjugation tables expand inline.

## Next step

Owner review of the unified list. No implementation work remains for this scope.

## Verification

2026-12-04: all 175 tests / 19 suites pass with network denied; strict typecheck, JavaScript syntax and diff checks pass. Four synthetic join tests cover ambiguity, source spellings, occurrence routing, POS/sense isolation, reference cycles, immutable inputs and candidate joins.

Live browser: 273 cards / 680 occurrences; `ven` retains `ver` and `venir`, with inline Indicativo/Subjuntivo/Imperativo and attached-pronoun tables. `acá` shows English senses and labels alongside grammar. English-meaning search works; source details open inline. Full list restored, dictionary loaded. Narrow viewport has no page overflow; no browser console errors.

## Knowledge impact

Temporary presentation only; update inspector usage documentation.

## Delivery

Owner authorized commit and push on 2026-12-04 to `codex/data-model-design`. Included with the Kaikki integration; no merge or deployment.
