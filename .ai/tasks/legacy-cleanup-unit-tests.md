---
status: done
branch: codex/data-model-design
updated: 2026-12-03
---

# Remove superseded processing and add runnable unit tests

## Scope

Retire the old coordinator and replaced deterministic formatting/tokenization/cache code. Preserve unreplaced AI enrichers and database services explicitly as legacy; no replacement provider integration, data deletion or migration. Add durable offline Jest tests for the new source preparation, dictionary routing, selection/counting, batch validation, coordinator and memory reuse. Use synthetic fixtures, no saved lyrics, no live AI/network, no new test framework. Preserve all prior uncommitted work outside the superseded code. No commit/push.

## Done when

- [x] Superseded implementations, their unused exports/helpers and obsolete tests removed with no dangling code imports.
- [x] Unreplaced legacy behavior and API break documented; current entry point unambiguous.
- [x] Runnable focused Jest command verifies meaningful new behavior and failure cases.
- [x] Existing suite/typecheck run and remaining baseline failures reported separately.
- [x] Maintenance rule, task and knowledge documentation updated.

## Completion evidence — 2026-12-03

Removed the old coordinator, generic runner, content assembly, formatter, tokenizer, token factory, session cache, their diagrams/tests and unused vocabulary-index/stage-validation code. Removed the unused direct `emoji-regex` dependency. Six unreplaced AI enrichers keep their shared context under `lib/types/legacyProcessing.ts`; their providers/helpers and JSON services remain. Public exports now expose replacement processing/contracts; the removed API has no compatibility wrapper. See the [retirement map](https://github.com/judithsanchez/bocaditosespanol/blob/da47b2984f88d6cf6c52c2a9e1395b974be9ede7/lib/pipelines/ContentProcessingPipeline.md).

Added seven Jest suites (78 tests), synthetic fixtures, `test:song` and `typecheck:song`. Coverage verifies source/UTF-16 boundaries, LRCLIB plain/fallback handling, annotations/marked forms, dictionary alternatives, missing-work routing, topic counting and partial coverage, excerpt constraints, batch validation/retries, word readiness, immutable plan handles, memory bounds and cancellation.

Pinned Node 20.19.0 results:

- `npm run test:song` with OS network denial: 78/78 pass, seven suites. Coverage output is ignored under `logs/song-test-coverage`.
- `npm run typecheck:song`: pass.
- Full `npm test -- --runInBand` with network denial: 99 pass / seven fail, 13 suites. Same existing failures: three cognate timestamp assertions, one sense timestamp assertion, three read-service log assertions. Removed obsolete tests are replaced by the new suite; no remaining suites excluded.
- Full `npm run typecheck`: 23 existing diagnostics, down from 29 after removing replaced modules/tests. No new missing-module diagnostics.
- No imports of removed modules remain. No provider calls, source retrieval, application-data writes, migrations, commit or push.

Updated the maintenance rule, current entry-point documentation and historical supersession notes. Earlier inline evidence remains in its original task records.

## Next step

Integrate evaluated linguistic/AI adapters and dictionary reconciliation against the new contracts. Retire remaining legacy enrichers/services as each replacement is verified. Existing legacy test/type failures are separate debt; the passing focused checks do not claim the whole repository is green.
