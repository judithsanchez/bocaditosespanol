# Bocaditos de Español

Spanish-learning backend under refactor. The current flow prepares song lyrics, analyzes Spanish forms with Apertium/UniMorph and collects Kaikki dictionary evidence. A temporary local inspector displays the results. The product frontend remains unimplemented. Local token AI and PostgreSQL dictionary persistence are now integrated.

## Project structure

- [`lib/pipelines/song`](lib/pipelines/song/README.md): source preparation, injected morphology/dictionary steps, catalogue/lesson planning and validated completion.
- [`lib/contracts`](lib/contracts/README.md): canonical Zod schemas and inferred TypeScript types.
- [`lib/linguistics`](lib/linguistics/README.md): Apertium, UniMorph and Kaikki adapters, conservative mapping and memory caches.
- [`lib/ai`](lib/ai/README.md): direct Claude client and local usage accounting; not yet connected to the song pipeline.
- [`tools/song-inspector`](tools/song-inspector/README.md): disposable searchable developer UI; source-bearing output stays in memory.
- [Official UI baseline](docs/design/ui/README.md): CSS tokens, original assets, approved mockups and future frontend specification.
- [`docs/design/database`](docs/design/database/README.md): current PostgreSQL/Prisma design and diagrams; not a deployed database.
- [Product intent](.ai/knowledge-base/product-intent.md), [knowledge base](.ai/knowledge-base/README.md), [tasks](.ai/tasks/README.md) and [research](.ai/research/README.md): decisions, implementation evidence and remaining work.

## Development

Use Node 20.19.0 from `.nvmrc`, npm and the committed lockfile:

```bash
nvm use
npm ci
npm run typecheck
npm run format:check
npm run check:structure
# Optional, after setup:morphology:
npm run audit:morphology
```

`npm run format` applies the pinned Prettier style to source, scripts and root configuration; `npm run format:check` verifies it without changing files. Formatting excludes generated artifacts and private logs. `npm run check:structure` checks local documentation targets and contract import structure offline.

Focused typecheck: `npm run typecheck:song`. Tests and Jest tooling were removed at the owner’s request on 2026-12-05; do not run or recreate tests without a new request. There is no product web build or deployment command.

## Temporary inspection

```bash
npm run setup:morphology
npm run setup:vocabulary
npm run inspect:song
```

Open [Song lab](http://127.0.0.1:4318/). Source preparation, morphology, Kaikki enrichment and local ELELex vocabulary evidence run automatically together. ELELex measurements do not assign learner levels. The inspector binds to loopback only, performs no AI or database writes and retains song-bearing results only in memory. Stop the process when finished. See [setup, retention and removal details](tools/song-inspector/README.md).

Only the Claude client requires the private API key described in [.env.example](.env.example). The inspector does not use that key. `npm run ai:stats` reads the content-free local usage ledger; logs and public morphology downloads remain ignored by Git.

## Automatic admin token processing

Run `npm run process:song` and open [Process a song](http://127.0.0.1:4325/). Enter an LRCLIB ID or paste lyrics. The independent coordinator runs ordinary enrichment, contextual identity recovery, ordinary enrichment again and essential missing-meaning review as needed. No broad AI enrichment, AI frequency or translation runs here.

Validated AI checkpoints and successful dictionary lookups are reused privately under ignored `.local/token-runs/`. Results distinguish ready words, names, vocalizations, review and provider retries. See the [runner guide](tools/token-run/README.md) and [verification record](.ai/tasks/token-run-coordinator.md). The local runner now persists validated lexical records in private local PostgreSQL. Set it up with `npm run db:start`, `npm run db:generate`, and `npm run db:migrate`; see the [database guide](lib/database/README.md). Accepted dictionary records are checked before external processing. No production database is used.

## Local AI translation previews

The [temporary comparison guide](tools/translation-comparison/README.md) describes direct API and ChatGPT-authenticated Codex runs. See the [admin preview decision](.ai/knowledge-base/local-ai-preview.md) for the intended panel workflow. The comparison works locally; an admin Run button and song-orchestrator integration are not implemented. Starting a runner consumes model usage; viewing existing results does not.

## Validation

The [obsolete-project cleanup](.ai/tasks/remove-obsolete-project.md) records current checks and the recovery anchor. The old Gemini steps, JSON services/data, token models and memory-bank diagrams have been removed. They were disconnected from the new processing flow. Current contracts, Prisma design, Claude client, source adapters and inspector remain.

Earlier validation results are dated evidence in the task records, not current failures. Tests were removed on **2026-12-05**. The earlier 266-test result is historical; typechecking, formatting and structural checks remain available. Historical results and retired-test counts belong to the linked task records.

## Hosting

Public hosting remains [paused](.ai/knowledge-base/hosting.md). This backend branch is not a deployable product website; no deployment is part of local processing or this cleanup.
