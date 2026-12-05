---
status: done
branch: master
updated: 2026-12-05
---

# Contextual identity comparison

## Outcome and scope
Add original sentences to round 1, strict schemas/types/prompts and per-occurrence output validation. Compare the same 18-word snapshot with Sonnet 5.5, Opus 5.5 and local Codex gpt-6.1-sol low. Owner explicitly requires commit/push before model execution.

## Done when
- [x] Round-1 v2 context and occurrence contracts, prompt and validators implemented.
- [x] Comparison runner and side-by-side word/context UI prepared.
- [x] Checks pass; source committed and pushed before any AI execution.
- [x] Three attempts finish and actual outcomes/metrics are visible.

## Current checkpoint
All three models completed and passed strict schema/reference validation for the identical 18-word, 47-occurrence snapshot. Comparison remains in memory on port 4323; no dictionary acceptance or followup analysis executed.

## Next step
Owner reviews model differences before accepting identities or running non-AI followups. Stopping the server loses the transient comparison; refreshing does not rerun it.

## Verification
Typecheck, formatting, structural and staged-diff checks passed before commit. Native structured output and semantic validation passed for all three live runs. No tests run. Sonnet: 35.147s, estimated USD 0.081292; Opus: 68.316s, USD 0.191384; Codex: 89.630s, subscription dollar charge unavailable. API total USD 0.272676. Different CLI envelope/effort means this is not a controlled model-only benchmark.

## Knowledge impact
[Two-stage workflow](../knowledge-base/lexical-ai-workflow.md) now requires context only in round 1; round 2 remains lexical and context-free.

## Delivery
Execution revision a8dec59 was committed and pushed to origin/master before POST /run. Comparison content remains transient and is never committed. Post-run documentation and stable completed-view polling follow separately.

## Owner review — 2026-12-05

Owner selected Sonnet 5.5, specifically valuing retention of name and ordinary lexical possibilities. Recorded [model and execution policy](../knowledge-base/identity-model-selection.md): admin-only preprocessing, prefer local Sonnet, otherwise a configured compatible local AI tool. No new run or automatic selection implemented by recording this decision.
