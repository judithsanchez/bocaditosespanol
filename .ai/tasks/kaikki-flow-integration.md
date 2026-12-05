---
status: done
branch: codex/data-model-design
updated: 2026-12-04
---

# Kaikki flow integration

## Outcome and scope

Owner adopted Kaikki after inspecting the trial. Move the provider and validated source-evidence contracts into the shared backend; invoke it after morphology through the orchestrator. Inspector loading/reprocessing includes meanings automatically, with no trial button or separate enrichment route.

Keep exact senses, provenance, bounded word-only requests and memory reuse. No AI, lyric persistence, accepted dictionary writes, Prisma migration or bulk import. Source adoption does not equate explanatory definitions with translation equivalents.

## Done when

- Shared orchestrator returns validated dictionary evidence using observed eligible forms and every discovered lemma.
- Inspector runs source, morphology and dictionary in one request, with progress and cached repeat loads.
- Superseded trial adapter/route/UI removed; offline tests, typecheck and live automatic-load verification pass.

## Current checkpoint

Shared provider, strict evidence contracts and automatic orchestration are implemented. The inspector always supplies the provider and has no separate trial path. Verified automatic initial/repeat loading.

## Next step

Owner review; raw-dump transport replacement and accepted dictionary publication remain separate future work.

## Research

[Kaikki dictionary](../research/kaikki-spanish-dictionary.md): existing hosted sample adapter retained; raw-dump replacement remains separate work.

## Knowledge impact

Update provider and orchestration notes to record adoption and current boundaries.

## Delivery

Owner authorized commit and push on 2026-12-04 to `codex/data-model-design`. Included in the Kaikki integration and unified inspector commit; no merge or deployment.

## Verification — 2026-12-04

178 tests / 19 suites pass with network denied. Strict typecheck and JavaScript syntax/diff checks pass. New integrated tests cover eligible observed forms plus all ambiguous lemmas, display-only exclusion, cache reuse, isolated per-word failures, mismatched report coverage and coordinator-clear invalidation.

The first validation found a test fixture calling `emptyParadigm` with obsolete extra arguments; corrected to its current one-argument API. Final typecheck and full tests pass.

Live browser initial load automatically returned 273 word groups, 680 occurrences and 654 dictionary entries / 453 lookups, with zero failures. `acá` English senses appear beside morphology without an extra action. Repeat Load song used zero dictionary requests and reused all 453 results. No browser errors; full list restored.
