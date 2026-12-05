---
status: done
branch: codex/data-model-design
updated: 2026-12-03
---

# Prepare Pedro Navajas before AI

## Outcome and scope

Record D45 (video plus excerpts first; synchronization deferred). Inspect selected LRCLIB record 25101990 and evaluate deterministic preparation for mixed language, parenthetical vocals, apostrophes, numbers and truncated forms. Preserve original text and spans; do not invent lexical expansions. Fix demonstrated preparation gaps within the existing TypeScript architecture. No AI calls, durable lyrics/excerpts, dependency installation, frontend, commit or push.

## Done when

- [x] Initial unsynchronized experience documented.
- [x] Plain/synced source differences checked without retaining lyrics.
- [x] Existing tokenization and available linguistic-tool behavior distinguished.
- [x] Source adapter/token preservation handle relevant orthographic cases without fabricating meanings.
- [x] Focused offline and existing regression checks run; remaining linguistic decisions stated.

## Current checkpoint

Selected record confirmed and processed in memory. Pure LRCLIB adapter prefers unchanged plain text; source tokenization preserves apostrophe/truncation marks and records orthographic flags. D46's supported foreign/vocal annotations exclude only those occurrences from Spanish lookup, enrichment and contextual word work while retaining visible text. The five reviewed occurrences in this trial were excluded correctly. This is not a required human-review production gate; automatic classification remains a future evaluated producer of the same annotations.

## Next step

Scoped preparation work complete. Next evaluate and integrate language/morphology/variant recognition with accepted dictionary data; establish coherent excerpt boundaries. Do not treat prepared tokens, cold-start work plans or Apertium alternatives as verified meanings. No AI call is needed to inspect these preparation outputs.

## Verification

Node 20.19.0: strict focused compilation, 70 additional inline preparation checks and all 103 prior non-AI checks passed. Existing Jest results remain 26 passed/seven failed; the full typecheck exactly matches 29 baseline diagnostics. No new test files, dependencies or fixtures added. One CRLF blank-block parsing issue found during review was corrected and checked.

Live song preparation: 680 word-like occurrences, 76 mechanical sentence units, 21 blank-line blocks, 650 counted occurrences, five display-only occurrences and 29 marked/numeric forms. An empty replacement dictionary leaves 268 distinct unresolved forms; this measures cold-start planning, not linguistic-tool coverage. Full source was never saved and was released after the probe. One public Apertium request used only short user-supplied examples; no AI requests or charges.

## Research and knowledge

[Preparation evidence](../research/lyric-preparation.md) distinguishes tool observations, implemented mechanics and unresolved linguistic work. [Runtime guide](../../lib/pipelines/song/README.md) documents annotation and retention boundaries. D45/D46 are recorded in [product intent](../knowledge-base/product-intent.md). No persistent schema or frontend change.

## Delivery

Local changes only; no commit, push or deployment. Earlier uncommitted work preserved.
