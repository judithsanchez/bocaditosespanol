---
status: done
branch: codex/data-model-design
updated: 2026-12-04
---

# Trial Kaikki dictionary enrichment

## Outcome and scope

Owner requested trying the previously researched Kaikki dictionary with the current song before deciding whether to adopt it. Add an isolated experimental adapter and inspector tables for English glosses, POS alternatives, sense-scoped labels, form/alias references and supplementary source forms. Zero AI calls, no accepted dictionary writes or core/Prisma adoption. Source-bearing results stay in memory. No commit/push requested for this trial.

Use bounded public word-record requests for this review, with deduplicated memory caching and at most two concurrent requests. This postprocessed route is deprecated; production adoption must evaluate the maintained raw dump separately. Do not equate explanatory glosses with English translation equivalents or select a contextual sense.

## Done when

- [x] Trial validates and projects only intended fields, preserves separate senses/POS and resolves bounded atomic references without stripping accents or source marks.
- [x] Inspector exposes meanings and labels in tables, with provenance and explicit missing/failed/unsupported cases.
- [x] Selected-song trial and cache reuse verified; no source files, AI calls or accepted dictionary mutations.
- [x] Offline tests, typecheck and browser checks pass; limitations documented for the owner's decision.

## Current checkpoint

Inspector-only trial implemented with Zod-derived types, explicit field projection, bounded/cached word lookups and source-reference navigation. New Dictionary trial tab shows separate POS/senses, labels, topics and source forms; existing word/lemma details link to it. No core provider, accepted translation or Prisma change. Owner review remains separate from this implementation’s completion.

## Next step

Owner reviews the open Dictionary trial. If adopted later, evaluate the maintained raw dump, semantic translation acceptance, canonical morphology mapping and attribution/refresh reconciliation before official integration.

## Verification — 2026-12-04

- All 171 tests / 18 suites pass with network denied; full strict typecheck and JS syntax checks pass. Synthetic cases cover distinct senses/POS, stripping unwanted fields, invalid/foreign records, source marks, unsupported references, cycles/depth, caches, failures, byte limits and clear invalidation.
- Live selected-song run: 402 initial words and 51 additional reference targets; 416 found, 31 not found, six skipped, zero partial/failed lookups and zero invalid source rows. All initial words represented; ten non-atomic/depth-limited relations unfollowed. 654 source entries, 1,468 lexical gloss senses, 302 form-reference senses and eight entries with unmapped POS. These are source coverage counts, not accepted translations or accuracy measurements.
- First run: 447 public word-file requests. Repeat: zero requests, all 453 lookups reused. No AI calls, database writes, raw dump download or source-bearing files.
- Verified diente noun/verb separation, oro noun/adjective/verb, oscuros → oscuro, pa' → para, and ambiguous lo reference not followed. Kaikki supplies venir source evidence including 302 form records, kept separate from UniMorph’s missing result.
- Browser verified search, sense tables, base-word links, lemma-to-dictionary navigation, cache reuse and no console errors. Adjusted narrow-pane tables to horizontal scrolling after visual inspection; readable screenshot verified. Left Dictionary trial open on diente.

## Attempts and findings

The public samples suffice for a disposable review, without evaluating the large raw download. Glosses include explanations and inflection descriptions; no heuristic promotes short strings to accepted translations. Reference resolution proves a target lookup exists, not that its POS/sense matches. Source word lookups can add entries unrelated to the intended song sense, intentionally preserving alternatives for review.

## Research

[Kaikki investigation](../research/kaikki-spanish-dictionary.md), [dependency note](../knowledge-base/dependencies/kaikki.md).

## Knowledge impact

Updated [dependency status](../knowledge-base/dependencies/kaikki.md), [research](../research/kaikki-spanish-dictionary.md), inspector guide and knowledge/research indexes. Sanitized operational note records data flow, limits and removal. Adoption remains undecided.

## Delivery

Local experiment; adoption remains the owner's later decision.

## Superseded trial status — 2026-12-04

The owner approved Kaikki after inspection. [Automatic flow integration](kaikki-flow-integration.md) moved the adapter/contracts into shared backend code and removed the manual trial path. This record remains historical evidence of the evaluation; source adoption is no longer pending.
