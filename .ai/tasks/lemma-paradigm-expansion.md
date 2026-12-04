---
status: done
branch: codex/data-model-design
updated: 2026-12-04
---

# Analyze forms first, then expand every discovered lemma

Owner approved Apertium-first discovery followed by UniMorph lookup of every lemma/POS and all its available forms. Retain UniMorph reverse lookup when Apertium has no usable reading. Keep observed readings separate from dictionary paradigms; no contextual selection, AI calls or database publishing.

## Acceptance

- [x] Every discovered lemma/POS has an explicit paradigm result, including missing/unsupported/failed coverage.
- [x] Inspector exposes forms, grammatical configurations and provenance, with links from observed words.
- [x] Repeated forms and lemmas reuse bounded memory results; original source remains transient.
- [x] Offline regression checks, full typecheck and selected-song/browser verification pass.

## Next step

Scoped work complete. Owner can inspect Lemmas or follow links from an observed word. Supplementary generation and dictionary meanings remain future work.

## Context

[Previous integration](non-ai-morphology-integration.md), [runtime guide](../../lib/linguistics/README.md), [source research](../research/spanish-morphology-tools.md). Existing unrelated worktree changes are preserved. No commit/push requested.

## Verification — 2026-12-04

141 tests / 16 suites pass with network denied; full strict typecheck, UI syntax and diff checks pass. Live result: 306 lemma/POS entries (194 available, 22 missing, 90 outside UniMorph POS coverage, zero failed), 10,374 available written forms and 14,210 configurations including unsupported native evidence. Initial run: seven APy batches, 15 fallback lookups and two local scans. Repeat: 255 forms and 306 entries reused, zero further requests/scans. Original 680 occurrences unchanged.

Browser verified new Lemmas view, `ven` links to both entries, `ver` 128 forms / 176 configurations and configuration pagination. `venir` remains explicitly missing. No AI requests, new dependencies, source persistence or dictionary publication. Replaced obsolete dual exact-form flow rather than leaving a second path. Runtime/inspector/architecture knowledge updated; research reused without claiming newly verified external guarantees. No commit, push, merge or deployment.
