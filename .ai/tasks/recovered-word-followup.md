---
status: done
branch: master
updated: 2026-12-05
---

# Recovered-word followup and lexical review preview

## Outcome and scope

Commit the prior decision; rerun selected Sonnet recoveries through ordinary enrichment; run a targeted missing-meaning review; provide a difference view and prepare a broad lexical/frequency review.

## Done when

- [x] Prior decision committed and pushed (4799ac1).
- [x] Selected recoveries processed with separate proper/common identities.
- [x] Targeted native structured-output check validated; comparison visible on 4324.
- [x] Broad prompt, schemas and payload prepared without claiming AI estimates are measurements.

## Current checkpoint

18 forms produced 19 lookup strings and 26 recovered identities. Two targeted gaps completed with local Codex in 15.9 seconds; no additional lookup targets returned. Two Kaikki source failures remain retry work. Broad preview: 393 ordinary identities, 20 batches; not run. No dictionary writes or automatic acceptance.

## Next step

Owner inspects before/after and proposals. Decide whether to execute the prepared broad review once; an optional clarification remains unanswered. Reconcile approved proposals before production persistence.

## Attempts and findings

Fresh provider batches showed transient failures. Kept unavailable-source status separate from lexical gaps. Identical English/Spanish spelling alone does not prove a missing meaning. Names never inherit ordinary noun definitions.

## Verification

Typecheck, formatting, structure and diff whitespace checks passed. Browser verified targeted results and comparison. No tests run.

## Research

Existing provider contracts and selected model comparison reused; no new external research.

## Knowledge impact

Updated [workflow](../knowledge-base/lexical-ai-workflow.md) and [harness instructions](../../tools/lexical-ai/FOLLOWUP.md).

## Delivery

Prior model preference committed/pushed on master. Owner requested committing/pushing the followup on 2026-12-05; delivery is recorded in Git.
