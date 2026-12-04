# Bocaditos de Español

Spanish-learning backend under refactor. The current flow prepares song lyrics, analyzes Spanish forms with Apertium/UniMorph and collects Kaikki dictionary evidence. A temporary local inspector displays the results. The product frontend, contextual AI integration and persistent database writer are not implemented.

## Project structure

- [`lib/pipelines/song`](lib/pipelines/song/README.md): source preparation, injected morphology/dictionary steps, catalogue/lesson planning and validated completion.
- [`lib/contracts`](lib/contracts): canonical Zod schemas and inferred TypeScript types.
- [`lib/linguistics`](lib/linguistics/README.md): Apertium, UniMorph and Kaikki adapters, conservative mapping and memory caches.
- [`lib/ai`](lib/ai/README.md): direct Claude client and local usage accounting; not yet connected to the song pipeline.
- [`tools/song-inspector`](tools/song-inspector/README.md): disposable searchable developer UI; source-bearing output stays in memory.
- [`docs/design`](docs/design/database/README.md): current PostgreSQL/Prisma design and diagrams; not a deployed database.
- [Product intent](.ai/knowledge-base/product-intent.md), [knowledge base](.ai/knowledge-base/README.md), [tasks](.ai/tasks/README.md) and [research](.ai/research/README.md): decisions, implementation evidence and remaining work.

## Development

Use Node 20.19.0 from `.nvmrc`, npm and the committed lockfile:

```bash
nvm use
npm ci
npm test -- --runInBand
npm run typecheck
```

Focused checks: `npm run test:song` and `npm run typecheck:song`. Tests use synthetic fixtures and require no live provider calls. There is no product web build or deployment command.

## Temporary inspection

```bash
npm run setup:morphology
npm run inspect:song
```

Open [Song lab](http://127.0.0.1:4318/). Source preparation, morphology and Kaikki enrichment run automatically together. The inspector binds to loopback only, performs no AI or database writes and retains song-bearing results only in memory. Stop the process when finished. See [setup, retention and removal details](tools/song-inspector/README.md).

Only the Claude client requires the private API key described in [.env.example](.env.example). The inspector does not use that key. `npm run ai:stats` reads the content-free local usage ledger; logs and public morphology downloads remain ignored by Git.

## Validation and cleanup

The [obsolete-project cleanup](.ai/tasks/remove-obsolete-project.md) records current checks and the recovery anchor. The old Gemini steps, JSON services/data, token models and memory-bank diagrams have been removed. They were disconnected from the new processing flow. Current contracts, Prisma design, Claude client, source adapters and inspector remain.

Earlier validation results are dated evidence in the task records, not current failures. Current validation: **145 tests / 12 suites pass with network denied; strict typecheck passes.** The pre-cleanup baseline was 178 tests / 19 suites. Seven suites containing 33 tests belonged solely to the removed implementation and were retired with it.

## Hosting

Public hosting remains [paused](.ai/knowledge-base/hosting.md). This backend branch is not a deployable product website; no deployment is part of local processing or this cleanup.
