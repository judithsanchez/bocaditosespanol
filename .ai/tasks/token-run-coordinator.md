---
status: done
branch: master
updated: 2026-12-05
---

# One-run token coordinator

## Outcome and scope

Owner authorized replacing manual token processing with ordinary enrichment, contextual identity recovery and essential lexical gap filling. No broad enrichment, AI frequency or translations. Preserve old experiment results. No tests or commit requested.

## Done when

- [x] Reference evidence, provider retries and readiness are reconciled.
- [x] One entry point accepts a new song and runs both AI stages automatically when needed.
- [x] Validated checkpoints reuse completed calls; result reports ready/review/retry states without claiming semantic perfection.
- [x] Live end-to-end verification and documentation completed.

## Current checkpoint

Completed 2026-12-05. New independent loopback runner accepts LRCLIB IDs or pasted lyrics. Strict request/result contracts, native structured AI output validation, bounded source retries and private per-item checkpoints are wired end to end. No broad enrichment, AI frequency or translation execution.

Live cold run completed both AI stages. A restart exposed batch-dependent reuse and a local-model timeout; individual contextual checkpoints now rebind occurrence IDs safely and survive changed source availability. Final rerun reused 23 identities and lexical responses with zero new AI calls: 250 ready, 8 names, 3 vocalizations, 2 review, 0 retry. The unresolved truncations remain review items. Browser verified report and attention filter. Typecheck, formatting and structure checks passed; no tests run.

## Boundaries

Local admin only; no production publication or Prisma writer. Validated proposals are not automatically accepted global aliases. Existing experiments and unrelated work preserved. No commit or push requested.

## Next step

Owner can enter another LRCLIB record or paste lyrics at localhost:4325 and run processing. Review genuine uncertainty after completion.

## Astra default and recovered-word completion — 2026-12-05

Owner authorized ordinary enrichment of Astra proposals, Astra low as the default, and commit/push. Astra 6.2 low proposed salado/salada and camarada using the unchanged contextual prompt and native structured schema (17.271 seconds). Validated per-item checkpoints were promoted locally with previous answers preserved. The complete ordinary followup returned source meanings for both; final report: 252 ready, 8 names, 3 vocalizations, zero review/retry and no errors. No new AI calls were needed for this pass. The alternative salado/salada endings remain explicit.

Both token AI stages now default to local Codex gpt-6.2-astra at low effort. Historical comparison tooling keeps its original Sol default; cached results retain original provider metadata. Typecheck, formatting and structure checks passed; no tests. Commit includes token workflow changes only, preserving concurrent UI design work.
