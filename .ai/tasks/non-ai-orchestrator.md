---
status: done
branch: codex/data-model-design
updated: 2026-12-02
---

# Goal: refactor song orchestration around reusable non-AI steps

## Outcome and scope

Replace the single eight-stage design with catalogue preparation and on-demand lesson preparation. Minimize repeated AI work through accepted dictionary reuse, explicit missing-work plans, combined operation boundaries and bounded process-memory reuse. Preserve all agreed enrichments, original sentence/word context, truthful partial results and independent word availability. Never persist excerpts, translations or contextual insights.

The user authorized implementation of the non-AI steps while they investigate the Claude API. This phase promotes the agreed TypeScript/Zod contracts and implements source preparation, dictionary indexing/work planning, grammar aggregation, explicit excerpt selection, catalogue/lesson coordinators, result validation, memory reuse and cancellation. It makes no AI calls and does not choose a morphology provider, implement topic detectors, fetch live lyrics, install dependencies, create migrations, change datasets or add tests/mocks/frameworks. Provider-specific AI integration and replacing the legacy public entry point follow later. Earlier commit/push authorization was completed; these new changes remain uncommitted unless requested.

## Done when

- [x] Runtime contracts have one canonical source; old design imports remain compatible.
- [x] Source preparation preserves text and spans; repeated-passage counting follows D30 with explicit segmentation policy.
- [x] Dictionary lookup retains accepted alternatives, rejects invalid snapshots and plans only missing/retryable enrichment.
- [x] Catalogue aggregates validate full coverage per READY topic; missing topics never become zero.
- [x] Lesson preparation applies explicit limits/focus and awaits required analysis; valid completion preserves independent word readiness.
- [x] Bounded memory reuse, in-flight sharing, invalidation and cancellation work without source-bearing persistence/logs or implicit AI fallback.
- [x] Offline focused checks pass; existing tests/typecheck are compared with the refreshed baseline; remaining AI/provider work is documented.

## Current checkpoint

Implemented `lib/pipelines/song` with separate catalogue/lesson plans and explicit pending work. Canonical contracts now live in `lib/contracts`, with compatibility re-exports at the original design paths. The legacy pipeline remains available until provider and recognizer integration is complete.

## Next step

This non-AI phase is complete. Next integrate evaluated linguistic sources, evidence reconciliation, persistence and the chosen AI API. The host must supply source/segmentation and excerpt policy; no live service is configured. See the [runtime handoff](../../lib/pipelines/song/README.md).

## Verification

- Node 20.19.0: strict focused compilation passed; 103 inline assertions passed with network denied. No tests, mocks or frameworks added.
- Verified original-text/UTF-16 preservation, passage repetition/count bounds, independent topics, accepted alternatives, dictionary minima, work deduplication, reduced AI input, missing-batch recovery, immutable plan handles, cache isolation/bounds/fresh ordering, and cancellation.
- All 81 compatibility exports are identical to their canonical runtime exports; all 17 Prisma/Zod enum sets agree.
- Refreshed and final existing Jest runs both report 26 passed / the same 7 failed. Full typecheck retains exactly the same 29 diagnostics; no new diagnostics.
- No AI calls, network requests, provider/configuration/dependency changes, database contact, dataset writes, migrations or deployments. Source-bearing results remain process memory only.
- Review caught two cancellation details before completion: fresh results must not be overwritten by earlier work, and a cancelled operation must still occupy its concurrency slot until it actually settles. Both are covered by focused checks.

## Knowledge impact

Updated the orchestrator guide, schema-location notes, README and backlog boundary. The runtime guide specifies the three future AI operations and exact reduced-input/batch handoff. Sanitized operational note saved privately; learning topic `separate-deterministic-preparation-from-provider-execution` queued because the personal knowledge repository contains unrelated changes.

## Delivery

Completed locally on `codex/data-model-design`; no commit, push, database migration or deployment.
