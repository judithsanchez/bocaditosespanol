---
status: done
branch: codex/orchestrator-efficiency-mr
updated: 2026-12-01
---

# Orchestrator batching and session reuse

## Outcome and scope

Implement the [accepted plan](https://chatgpt.com/space/page_5f99094452b88191a7c3db62a09f6b31): improve batching, orchestration structure, vocabulary lookup, metrics, and bounded memory reuse. Preserve every enrichment. Keep prompt factories, request construction, response schemas, provider/SDK calls, model settings, and existing retry/timeout internals unchanged. AI replacement is future work.

Use existing stored data and offline checks only. **No AI calls.** No new test files, mocks, frameworks or data mutation. The subsequent request to create an MR authorizes committing and pushing this refactor. Existing unrelated knowledge/research changes must be preserved.

## Done when

- [x] Create `codex/orchestrator-efficiency` from the current checkout without discarding existing edits.
- [x] Capture refreshed checks and protected-file/data hashes before implementation.
- [x] Centralize configurable batching, preserve coverage/order, and expose text-free metrics.
- [x] Support bounded session-only reuse of eligible validated work, repeated runs, resume, and explicit fresh runs without sharing mutable cached objects.
- [x] Improve orchestration responsibilities and vocabulary lookup without changing AI calls.
- [x] Evaluate parallel execution; retain sequential processing if safe overlap needs excluded calling-layer changes.
- [x] Verify with stored-data replay and existing checks; demonstrate prompt/provider/data preservation and distinguish baseline failures.
- [x] Update project context and capture required learning/operational documentation.

## Current checkpoint

Implemented and verified on `codex/orchestrator-efficiency`. Eight stages retained; configurable batching, bounded memory checkpoints, strict vocabulary membership, validated completion and pure content/grammar assembly are in place. Prompt/provider files, six enrichment call expressions, AI settings, retry/timeout/limiter code and stored data are unchanged. Default processing writes nothing; the orchestrator no longer persists sentence/content payloads. Optional vocabulary mode withholds nonempty words whose final stages cannot certify success.

## Next step

Review the merge request. A future separately scoped AI replacement should repair success signaling and the grammar response mapping before enabling broader cache reuse, word persistence or concurrency. No live run is authorized by this task.

## Attempts and findings

- 2026-12-01: Source inspection found per-processor limiters and uncancelled timeout races. Parallel execution remains conditional; changing retry/deadline behavior is excluded. Some steps swallow failures, so a resolved promise alone cannot certify reusable work. Generated IDs/timestamps require retaining prepared state in memory.
- 2026-12-01: Existing grammar response mapping is inconsistent with its schema. Do not change schemas; exclude ambiguous results from reuse. Existing content persistence includes sentence text; keep session reuse and offline validation free of durable sentence writes.

- 2026-12-01: Kept serial execution after confirming limiter scope and uncancelled timeout behavior. Nonempty suffix stages cannot establish success without excluded AI-boundary changes; cache only validated prefixes and withhold their word persistence.
- 2026-12-01: Initial local insight validation rejected an existing valid response that omitted redundant content. Made content optional while retaining unique known-ID and optional-content matching; the existing test then returned to baseline. This changes only local post-response validation, not AI schemas.

## Verification

All checks used pinned Node 20.19.0. Existing tests and stored replay ran with the AI key unset and network denied by macOS `sandbox-exec`.

- Refreshed pre-change baseline: 26 tests passed, seven failed, 40 type diagnostics.
- Final `npm test -- --runInBand --silent`: 26 passed, the identical seven failed (three cognate cases, one senses case, three read-service error-log cases).
- Final `npm run typecheck`: 29 remaining baseline diagnostics; zero new diagnostic signatures. Removed obsolete type references in touched code account for the reduction.
- Inline stored replay passed across 213 sentences and 630 words: batching order/coverage, selective insight progress (213 processed / 108 returned / 22 batches), grammar merge, strict dictionary reads, resume, reuse, fresh bypass, invalidation, mutation isolation, shared sessions, LRU/byte limits, clearing during execution and no live fallback.
- Known-vocabulary replay reused eight stages; replay with four new words reused five and reran the three unverified stages. A failed insight replay resumed after three cached stages. Nonempty ambiguous stages remain uncached.
- Tokenization matched original sentence links and vocabulary identity on 426 stored sentence entries; source-derived tokenization calls fell from 852 to 213. This is not a measured wall-clock benchmark.
- All 19 protected file/data hashes, all six enrichment call expressions, retry/timeout method and rate limiter matched the baseline. Provider instances: zero; AI calls: zero; stored-data writes: zero.
- No test files/frameworks/mocks were added. Existing tests were unchanged. `git diff --check` passed.

No claim of live output quality, measured billing savings or faster external requests is made.

## Research

Source findings and decisions are in the accepted plan. No external AI/provider investigation is required for this offline refactor.

## Knowledge impact

Updated the [orchestrator note](../knowledge-base/orchestrator.md), [API guide](https://github.com/judithsanchez/bocaditosespanol/blob/da47b2984f88d6cf6c52c2a9e1395b974be9ede7/lib/pipelines/ContentProcessingPipeline.md) and README validation baseline, preserving the earlier inspection as historical. Private operational runbook saved as `docs/bocaditos-orchestrator-offline.md` in personal-codex, uncommitted because that repository contains unrelated changes. Project-learning capture for “Reuse validated pipeline work with bounded session checkpoints” is queued by its helper for the same reason.

## Delivery

MR preparation uses `codex/orchestrator-efficiency-mr` based on current `origin/master`, with only this refactor copied from `codex/orchestrator-efficiency`. Original checkout and unrelated edits are preserved. [MR #17](https://github.com/judithsanchez/bocaditosespanol/pull/17) is open against `master`; implementation commit `5bdce6f` is pushed. Nothing merged or deployed.
