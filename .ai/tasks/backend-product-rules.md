---
status: done
branch: codex/data-model-design
updated: 2026-12-02
---

# Clarify backend product rules

## Outcome and scope

Record the owner's backend follow-up answers after [product reconciliation](product-answer-reconciliation.md). Define word readiness, failure isolation, advance catalogue preparation and filter-to-lesson flow. Documentation only; UI, runtime and schema changes excluded.

## Done when

- [x] Record D41–D44 and supersede the old all-word-enrichments lesson gate.
- [x] Clarify minimum classification/translation without inventing requirements.
- [x] Check documentation links, changed wording and preservation of original answers.

## Current checkpoint

Owner confirmed supported English dictionary meanings and known POS suffice; contextual sense choice and detailed grammar are not required for availability. Word failures are isolated. Catalogue grammar/dictionary information is prepared in advance; filters select songs before lyrics are examined for relevant excerpts on demand. These choices do not declare optional enrichment complete or authorize storing lyrics/translations.

## Next step

The subsequent [contract alignment](backend-contract-alignment.md) is complete. Selection limits, frontend filter choices and operational scheduling remain later specifications.

## Verification

Checked 68 added/new local documentation links and anchors, preserved all 11 original review answers, and passed whitespace checks. Changes are Markdown only. Existing uncommitted documentation preserved; no application code, schema or data changed. No application tests run for documentation-only work.

## Knowledge impact

[Core product intent](../knowledge-base/product-intent.md), the decision register and dictionary/classification guidance now distinguish availability from full enrichment. Updated contract/backlog notices identify the superseded readiness gate.

## Delivery

Initially delivered uncommitted. The owner authorized including these records in the 2026-12-02 commit/push with the [contract alignment](backend-contract-alignment.md); no deployment.
