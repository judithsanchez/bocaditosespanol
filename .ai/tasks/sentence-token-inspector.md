---
status: done
branch: codex/data-model-design
updated: 2026-12-04
---

# Sentence and token inspector

## Outcome and scope

Show the entire processed song in sentence units, with dictionary definitions/English meanings on hover and all existing token evidence in a click-open modal. Retain word-list inspection. Temporary memory-only UI; no AI, new provider calls on interaction, persistence or product architecture changes.

## Done when

- [x] Sentence order, punctuation and occurrence-specific spelling are preserved.
- [x] Hover/focus previews available glosses, with missing and skipped data explained.
- [x] Click/tap/keyboard opens full existing evidence; modal closes and restores focus.
- [x] Existing checks and browser verification pass.

## Current checkpoint

Implemented default sentence reading with search highlights, focus/hover definitions and a native full-evidence dialog. Existing word list remains available. Source glosses stay labeled as dictionary alternatives. Source-bearing UI state remains transient.

## Next step

Owner review in the running inspector. Upstream dictionary availability remains outside this presentation change.

## Verification

2026-12-04: 20 existing inspector tests pass, strict typecheck, formatting, structure and diff checks pass. Browser confirms 76 sentence units / 680 tokens; every rendered sentence and token exactly matches the source report, including punctuation. English-meaning search highlights matches without hiding text. Preview on keyboard focus, modal opening, Escape/focus restoration, Close, view switching and expanded conjugation/attached-pronoun tables verified; no console errors or horizontal page overflow in the observed narrow layout. Hover uses the same preview handler.

Restarting the local server to add the new static asset required reloading providers. This run has 193 dictionary entries and 290 failed lookups; successful evidence remains available (including acá), missing meanings are explicit. No AI calls.

## Research

Existing inspector implementation and [unified word inspector](unified-word-inspector.md).

## Knowledge impact

Updated the [inspector usage guide](../../tools/song-inspector/README.md) and knowledge index.

## Delivery

Local changes only; no commit or push requested for this follow-up.

## Search correction — 2026-12-04

Owner reported `la` returning all 273 word cards. Search serialized whole evidence objects and matched substrings in metadata. Replaced that index with selected linguistic values and whole-term matching, and added an explicit exact-written-word default. Browser verified `la` returns one word card and highlights only `la`/`La` (56 occurrences), preserving all 76 sentences. Broader `here` search highlights three loaded occurrences. Existing 20 inspector tests and typecheck pass; focused command assertions cover metadata exclusion, exact casing, accents/apostrophes, English meanings, grammar and clearing. No cache-policy changes or server restart.
