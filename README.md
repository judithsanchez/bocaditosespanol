# Bocaditos de Español

Bocaditos is a paused Spanish-learning project that grew out of teaching work. This checkout retains the TypeScript processing core, services, schemas, JSON data, and existing tests for future work.

The frontend, Next.js API routes, React UI, styling framework, and web build configuration have been removed. There is no product web server. A disposable local [song inspector](tools/song-inspector/README.md) is available for development. The former song catalogue and learning activities remain in Git history.

## Project structure

- `lib/pipelines`, `lib/factories`, `lib/providers`, `lib/utils`: processing and AI enrichment.
- `lib/services`, `lib/config`: JSON persistence, reads, and configuration.
- `lib/types`: legacy schemas and types.
- `lib/contracts`: canonical replacement Zod schemas and inferred types.
- [Non-AI song orchestration](lib/pipelines/song/README.md): catalogue/lesson preparation, injected non-AI morphology, adopted Kaikki dictionary enrichment and typed AI handoffs; AI and database integration remain pending.
- [Claude SDK and local accounting](lib/ai/README.md): direct request wrapper, ignored usage logs and `npm run ai:stats`; not yet connected to the song steps.
- `docs/data`: existing JSON data, retained unchanged.
- `lib/**/__tests__`: Jest tests, including offline unit tests for the replacement song pipeline.
- [`.ai/`](.ai/README.md): canonical instructions, skills, knowledge, research, and task records.
- [Core product intent](.ai/knowledge-base/product-intent.md): future learner experience, accepted review answers and deliberately deferred decisions.
- [Database design atlas](docs/design/database/README.md): proposed Prisma model and database interactions, with formal diagrams; not integrated into the retained core.

## Development

Use Node 20.19.0 from `.nvmrc` and npm:

```bash
nvm use
npm ci
npm run test:song
npm run typecheck:song
npm test
npm run typecheck
```

There are no product `dev`, `start`, web `build`, or Next.js `lint` commands; `inspect:song` starts only the disposable inspector. Type checking does not emit a runnable package; the existing `@/` imports require alias support when integrating the core into a future runner.

Before invoking processing or data services, review `.env.example` and `lib/config/DatabaseConfig.ts`. Local reads use the legacy `NEXT_PUBLIC_READ_LOCAL_FILES` variable (retained for compatibility, with no Next.js dependency). The configured local directory is a machine-specific absolute path, not automatically this checkout's `docs/data`. Remote reads use the configured public GitHub Pages data. AI enrichment uses `GOOGLE_GENERATIVE_AI_KEY`. No live enrichment or data writes were exercised for the cleanup.

## Temporary inspection

Run `npm run setup:morphology` once, then `npm run inspect:song` and open [Song lab](http://127.0.0.1:4318/) to explore the selected LRCLIB song's preparation. Source, morphology and Kaikki dictionary enrichment run automatically together. All source-bearing results stay in memory; no AI or database writes. See [run/removal instructions](tools/song-inspector/README.md).

## Validation

2026-12-04: adopted Kaikki into shared non-AI orchestration and automatic inspector loading. **178 tests / 19 suites pass offline**; full strict typecheck passes.

2026-12-04: the [unified word inspector](tools/song-inspector/README.md) combines meanings, grammar, occurrences and forms in one searchable list. **175 tests / 19 suites pass offline**, and full strict typecheck passes.

On 2026-12-04, [morphology contract boundaries](.ai/tasks/morphology-contract-boundaries.md) route morphology through the orchestrator, validate tool/report data with Zod-derived types and expose an explicit source-free candidate projection. **161 tests / 17 suites pass with network denied**, full strict typecheck passes, and Prisma CLI 7.10.1 validates the existing design. Live selected-song processing and repeat-cache checks pass; no AI, accepted dictionary writes, migration or runtime Prisma client.

On 2026-12-04, [inspector conjugation tables](tools/song-inspector/README.md) organize all available lemma configurations by form/mood/tense and separate verb/pronoun features for display. **145 tests / 17 suites pass with network denied**; full strict typecheck and browser checks pass. Backend grammar acceptance is unchanged.

On 2026-12-04, [lemma paradigm expansion](.ai/tasks/lemma-paradigm-expansion.md) implements Apertium-first discovery, UniMorph lemma/POS expansion and reverse-lookup fallback. The inspector exposes all available configurations and explicit gaps. **141 tests / 16 suites pass with network denied**; full strict typecheck passes. Selected-song processing and browser inspection verified; no AI calls or database writes.

On 2026-12-04, [non-AI morphology integration](lib/linguistics/README.md) adds actual Apertium/UniMorph candidates to the inspector. **135 tests / 16 suites pass with network denied**, and full strict type checking passes. Live song processing and per-source UI details were separately verified. No AI calls or application-data writes.

On 2026-12-04, [remaining core fixes](.ai/tasks/remaining-core-checks.md) and [temporary inspector checks](.ai/tasks/song-inspector.md) pass: **114 tests / 15 suites**, with network denied, and **zero TypeScript errors**. Corrected changed-cognate timestamps and colliding sense IDs, separated provider DTOs from stored sentences, repaired grammar key types and replaced legacy lyric fixtures with synthetic examples. Removed unused legacy API/frontend definitions and nonexistent exports. No tests were disabled and compiler strictness is unchanged. Live inspector browsing separately verified source preparation, not AI quality or database integration.


On 2026-12-03, [legacy cleanup and unit tests](.ai/tasks/legacy-cleanup-unit-tests.md) retired the superseded coordinator, sentence formatter, tokenizer and session cache. All **78 replacement unit tests pass** with network access denied; `npm run typecheck:song` passes. The full suite reports **99 passed / seven existing legacy failures** (cognate/sense timestamp and database log assertions). Full type checking reports **23 existing legacy diagnostics**, down from 29 after deleting replaced modules. No AI calls, data writes or migrations were made. Unreplaced AI enrichers and JSON services remain; the [retirement map](lib/pipelines/ContentProcessingPipeline.md) documents the API break and remaining work.

The following results are historical baselines:

On 2026-12-02, the [non-AI song orchestration](.ai/tasks/non-ai-orchestrator.md) passed strict focused compilation and 103 inline offline checks on Node 20.19.0. Existing tests remain at 26 passed / 7 failed, and all 29 baseline type diagnostics are unchanged. Contract compatibility and all 17 Prisma/Zod enums agree. No providers, application data, dependencies or migrations were changed.

On 2026-12-01, the orchestrator refactor was checked with pinned Node 20.19.0 and network access denied: 26 tests passed and the same 7 failed. Type checking reported 29 remaining baseline diagnostics, down from the refreshed pre-change baseline of 40. Stored-data replay passed; no AI calls or data writes were made. Batching is configurable, validated work can be reused in memory, and content processing now defaults to no persistence. See the [pipeline guide](lib/pipelines/ContentProcessingPipeline.md) and [refactor task](.ai/tasks/orchestrator-efficiency.md) for boundaries and known limits.

On 2026-11-30 with available Node 20.20.2, tests returned the same 26 passes and 7 failures; type checking reported 40 existing core errors with no new source diagnostics compared with the previous compiler options. The exact pinned Node 20.19.0 was not used for this cleanup. Detailed validation results are recorded in the [cleanup task](.ai/tasks/remove-frontend.md). Known core failures are not repaired as part of removing the web application.

Historical baseline, 2026-10-31 at `1992cb98b74d8eb0324f3882d8b597ac39397272`: 26 tests passed and 7 failed across 8 suites (5 passed, 3 failed), on both Node 26.0.0 and Node 20.19.0. The former lint command opened a setup prompt; the former web build failed on an obsolete `contentRequestSchema` import in an API route. Those web checks no longer apply.

## Hosting

Production was paused and Vercel's Git connection removed on 2026-11-30. Both public domains returned `503 DEPLOYMENT_PAUSED`; existing previews and settings were preserved. See [hosting and recovery](.ai/knowledge-base/hosting.md). This core-only branch is not a deployable website.
