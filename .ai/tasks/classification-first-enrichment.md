---
status: backlog
branch: null
updated: 2026-12-02
---

# Replace the separate AI grammar pass with tool-first analysis

## Outcome and scope

User requested recording this future change during the [database workshop](database-model-design.md). Follow [D15/D16](../knowledge-base/decisions/classification-first-enrichment.md): analyze with programmatic tools first and normalize to closed enum-backed contracts; use original sentence context with AI for gaps/ambiguity when needed, discover reusable lexical alternatives, populate supported grammar/forms programmatically, and return both sentence translations without durable storage. This backlog record does not authorize starting code/prompt/provider implementation during the workshop.

Scope clarification D18: do not implement or optimize dictionary refresh triggers, schedules, owner-feedback update workflows or detailed revision-history/rollback policy in this task. Initial population, missing required enrichment, failure handling and reuse remain in scope. Existing fresh-run/session semantics are preserved; they are not a new dictionary refresh workflow.

## Done when

- [ ] Finalize occurrence, lexical-candidate, enum/unknown contracts against the agreed domain model. Preserve multiple coherent analyses; distinguish occurrence selection from dictionary possibilities.
- [ ] Reuse programmatic classifications and lexical alternatives; integrate only necessary gap/disambiguation work into the sentence-analysis AI operation alongside literal/natural translations. Avoid a mandatory extra classification call. Never replace original context with only a lemma.
- [ ] Select and validate the programmatic morphology source(s), map native features, populate all supported forms on entry creation, and preserve versions, conflicts and unsupported results explicitly.
- [ ] Account for every required existing grammar responsibility before retiring `GrammaticalEnricherStep`; preserve meanings, regional/register information, cognates and learning insights. Incomplete data must not be published as complete.
- [ ] Map `apretado` to supported verb-participle/adjective alternatives; retain `haber` and `pensar` canonical entries with `he`/`pensado` form records. D24 excludes a separate compound-group output requirement from this iteration.
- [ ] Preserve literal/natural sentence translation delivery, existing in-memory reuse and fresh-run behavior; exclude sentence text/translations/occurrence links from durable storage and logs. Preserve only the explicitly accepted source-excerpt browser cache exception.
- [ ] Verify identifier/coverage validation, enum rejection, ambiguity, failed/partial tool results, provenance, reuse and privacy boundaries with appropriate authorized checks. Do not add test files/frameworks without explicit authorization.
- [ ] Measure or clearly qualify quality, requests/token use and latency; compare existing check results with the dated baseline. No hypothetical savings presented as measured results.

## Current checkpoint

2026-12-02: the user authorized the [non-AI orchestration phase](non-ai-orchestrator.md). Canonical runtime contracts, dictionary reuse and provider-independent planning are implemented there. This broader task remains backlog for choosing/integrating linguistic sources and replacing AI stages; no live AI operation is authorized by that phase.

D39–D44 contract alignment is complete in the [isolated design task](backend-contract-alignment.md): per-topic status/counts, English-meaning/POS word minima, isolated word failures and distinct catalogue/lesson requests. Runtime integration remains this backlog’s future scope. Use the current contracts rather than the superseded all-enrichments/all-topics readiness gate.

Architecture direction recorded, implementation not started. The user approved tool-first classification with AI for gaps/context, replacing the initial blanket AI-classification proposal. The workshop has completed isolated [concrete schema drafts](../knowledge-base/concrete-data-schema.md), including occurrence/proposal contracts, source-free writes and the full existing-enrichment mapping. Their strict TypeScript checks and Prisma structural validation passed; provider encoding and linguistic reconciliation remain implementation work. Current source still uses separate AI stages and lacks the proposed contextual classification contract. Existing enums are not sufficient evidence of linguistic completeness. Tool/provider choices, native-feature mapping, source-conflict policy and measured linguistic coverage remain open. Draft enum vocabulary and field ownership are now specified.

## Next step

Use the D39–D44-aligned draft contracts as the implementation baseline; scope implementation and choose morphology sources before editing runtime stages or prompts. Verify provider-specific structured-output compatibility rather than assuming every Zod refinement is enforced by a provider.

## Verification

Source inspection and documentation checks only. No AI requests, dependency changes, test files or runtime edits. A follow-up anonymous Apertium check recognized both analyses of `apretado`, `he` and `pensado`, but missed `saoko`, `saoco` and the three colloquial/derived examples. These probes are not verification of the new pipeline.

## Research and knowledge impact

[Morphology tools](../research/spanish-morphology-tools.md), [spelling variants](../research/spelling-variants.md), [participles/compound tenses](../research/participles-compound-tenses.md), [context input decision](../knowledge-base/decisions/contextual-word-processing.md), and the authoritative [classification-first decision](../knowledge-base/decisions/classification-first-enrichment.md).

## Delivery

Backlog only. The accepted design and this backlog are included in the user-authorized documentation publication checkpoint on `codex/data-model-design`. No implementation branch, MR, merge or deployment.

## Scoped follow-up — 2026-12-04

[Non-AI morphology integration](non-ai-morphology-integration.md) implements candidate analysis and inspector visibility with Apertium/UniMorph. The broader task remains backlog: contextual AI, complete supported-form population, accepted dictionary publication and replacement of the remaining legacy AI enricher are not completed by this integration.

The [lemma expansion follow-up](lemma-paradigm-expansion.md) retrieves all available UniMorph forms per discovered lemma/POS in memory. Complete coverage, supplementary generation, durable publication and AI enrichment still remain outside the implemented scope.
