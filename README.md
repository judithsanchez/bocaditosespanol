# Bocaditos de Español

Bocaditos is a paused Spanish-learning project that grew out of teaching work. This checkout retains the TypeScript processing core, services, schemas, JSON data, and existing tests for future work.

The frontend, Next.js API routes, React UI, styling framework, and web build configuration have been removed. There is no web server or replacement CLI. The former song catalogue and learning activities remain in Git history.

## Project structure

- `lib/pipelines`, `lib/factories`, `lib/providers`, `lib/utils`: processing and AI enrichment.
- `lib/services`, `lib/config`: JSON persistence, reads, and configuration.
- `lib/types`: existing schemas and types, retained unchanged.
- `docs/data`: existing JSON data, retained unchanged.
- `lib/**/__tests__`: existing Jest tests.
- [`.ai/`](.ai/README.md): canonical instructions, skills, knowledge, research, and task records.
- [Core product intent](.ai/knowledge-base/product-intent.md): future learner experience, accepted review answers and deliberately deferred decisions.
- [Database design atlas](docs/design/database/README.md): proposed Prisma model and database interactions, with formal diagrams; not integrated into the retained core.

## Development

Use Node 20.19.0 from `.nvmrc` and npm:

```bash
nvm use
npm ci
npm test
npm run typecheck
```

There are no `dev`, `start`, web `build`, or Next.js `lint` commands. Type checking does not emit a runnable package; the existing `@/` imports require alias support when integrating the core into a future runner.

Before invoking processing or data services, review `.env.example` and `lib/config/DatabaseConfig.ts`. Local reads use the legacy `NEXT_PUBLIC_READ_LOCAL_FILES` variable (retained for compatibility, with no Next.js dependency). The configured local directory is a machine-specific absolute path, not automatically this checkout's `docs/data`. Remote reads use the configured public GitHub Pages data. AI enrichment uses `GOOGLE_GENERATIVE_AI_KEY`. No live enrichment or data writes were exercised for the cleanup.

## Validation

On 2026-12-01, the orchestrator refactor was checked with pinned Node 20.19.0 and network access denied: 26 tests passed and the same 7 failed. Type checking reported 29 remaining baseline diagnostics, down from the refreshed pre-change baseline of 40. Stored-data replay passed; no AI calls or data writes were made. Batching is configurable, validated work can be reused in memory, and content processing now defaults to no persistence. See the [pipeline guide](lib/pipelines/ContentProcessingPipeline.md) and [refactor task](.ai/tasks/orchestrator-efficiency.md) for boundaries and known limits.

On 2026-11-30 with available Node 20.20.2, tests returned the same 26 passes and 7 failures; type checking reported 40 existing core errors with no new source diagnostics compared with the previous compiler options. The exact pinned Node 20.19.0 was not used for this cleanup. Detailed validation results are recorded in the [cleanup task](.ai/tasks/remove-frontend.md). Known core failures are not repaired as part of removing the web application.

Historical baseline, 2026-10-31 at `1992cb98b74d8eb0324f3882d8b597ac39397272`: 26 tests passed and 7 failed across 8 suites (5 passed, 3 failed), on both Node 26.0.0 and Node 20.19.0. The former lint command opened a setup prompt; the former web build failed on an obsolete `contentRequestSchema` import in an API route. Those web checks no longer apply.

## Hosting

Production was paused and Vercel's Git connection removed on 2026-11-30. Both public domains returned `503 DEPLOYMENT_PAUSED`; existing previews and settings were preserved. See [hosting and recovery](.ai/knowledge-base/hosting.md). This core-only branch is not a deployable website.
