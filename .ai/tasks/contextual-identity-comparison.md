---
status: in-progress
branch: master
updated: 2026-12-05
---

# Contextual identity comparison

## Outcome and scope
Add original sentences to round 1, strict schemas/types/prompts and per-occurrence output validation. Compare the same 18-word snapshot with Sonnet 5.5, Opus 5.5 and local Codex gpt-6.1-sol low. Owner explicitly requires commit/push before model execution.

## Done when
- [x] Round-1 v2 context and occurrence contracts, prompt and validators implemented.
- [x] Comparison runner and side-by-side word/context UI prepared.
- [ ] Checks pass; source committed and pushed before any AI execution.
- [ ] Three attempts finish and actual outcomes/metrics are visible.

## Current checkpoint
Preparation-only server freezes inputs; /run enforces clean pushed master. No AI has run yet.

## Next step
Review changes, commit/push, launch one authorized comparison and inspect actual outputs.

## Verification
Typecheck passed after contextual contract changes. Remaining preflight checks and live results pending. No tests requested or run.

## Knowledge impact
[Two-stage workflow](../knowledge-base/lexical-ai-workflow.md) now requires context only in round 1; round 2 remains lexical and context-free.

## Delivery
Commit/push pending before execution.
