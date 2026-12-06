---
status: done
branch: null
updated: 2026-12-06
---

# Automatic song translation

## Outcome and scope

Owner correction: song processing includes translation, potentially in parallel with token enrichment. Persist translations only when both admin and dev; run translation without database persistence for learner processing. This supersedes the separately triggered requirement in the earlier translation workflow decision.

## Done when

- [x] Processing includes translation and reports its independent outcome truthfully.
- [x] Admin/dev results persist against the exact source revision; learner results never enter the database.
- [x] Selected model confirmed and used; no silent fallback.
- [x] La Perla (25536532) and DtMF (31136640) have validated saved translations.
- [x] Appropriate type/structure checks pass; no tests requested.

## Current checkpoint

Read-only database inspection on 2026-12-06 found saved lyric revisions for both affected songs but zero translation runs. Pedro Navajas retains one translation run. The processing server invokes token processing without translation; existing admin translation is a separate CLI. No evidence of deleted translations was established. Source lyrics survive.

Owner confirmed automatic server-side selection: both dev and admin use GPT-6.2 Astra low and persist. Other combinations use the selected Sonnet API model without DB writes. Implemented dispatcher, API-only executor, parallel admin integration and restart-status persistence. The public learner processing endpoint remains absent; raw pasted-text lexical diagnostics remain token-only.

## Next step

Owner can review the ten flagged DtMF sentences. Public learner endpoint integration remains future work outside the current local admin application.

## Verification

Node 20.19.0 typecheck and structure checks passed; focused formatting, JavaScript syntax and diff checks passed. No tests created or run. Restarted the idle local processing service and verified its status response. Both immutable snapshots validated on DB readback: La Perla 62 sentences, zero missing and zero flags; DtMF 59 sentences, zero missing and ten flagged sentences (NEEDS_REVIEW). No token processing was repeated. Learner API execution is structurally isolated from DB access but not live-called.

## Knowledge impact

Updated translation workflow and model-selection notes, root README and runner guides. Project-learning capture queued because the personal-codex worktree contains unrelated changes.

## Delivery

No commit or push. Local processing service restarted with the fix. Shared translation execution was exercised by the two backfills; the full token-plus-translation path was inspected and compiled, not rerun merely to repeat already completed word processing.
