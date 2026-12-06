# Bocaditos de Español

Spanish-learning backend under refactor. The current flow prepares song lyrics, analyzes Spanish forms with Apertium/UniMorph and collects Kaikki dictionary evidence. A temporary local inspector displays the results. The local admin song catalogue and sentence activity read saved content through the local admin API. Local token AI and PostgreSQL dictionary persistence are now integrated.

## Project structure

- [`frontend`](frontend/README.md): database-backed admin catalogue and approved Light/Dark sentence activity.
- [`lib/pipelines/song`](lib/pipelines/song/README.md): source preparation, injected morphology/dictionary steps, catalogue/lesson planning and validated completion.
- [`lib/api`](lib/api/README.md): local learner/admin database reads, generated OpenAPI and typed UI clients.
- [`lib/contracts`](lib/contracts/README.md): canonical Zod schemas and inferred TypeScript types.
- [`lib/linguistics`](lib/linguistics/README.md): Apertium, UniMorph and Kaikki adapters, conservative mapping and memory caches.
- [`lib/ai`](lib/ai/README.md): direct Claude client and local usage accounting; not yet connected to the song pipeline.
- [`tools/song-inspector`](tools/song-inspector/README.md): disposable searchable developer UI; source-bearing output stays in memory.
- [Official UI baseline](docs/design/ui/README.md): CSS tokens, original assets, approved mockups and frontend specification.
- [`docs/design/database`](docs/design/database/README.md): PostgreSQL/Prisma design diagrams; the runtime schema is in `prisma/`.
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

Focused typecheck: `npm run typecheck:song`. Tests and Jest tooling were removed at the owner’s request on 2026-12-05; do not run or recreate tests without a new request. `npm run build` now builds the static frontend; there is no deployment command.

## Song catalogue and activity

Optional video (2026-12-06): songs with a valid saved YouTube ID display the player above the lyric. Video, lyric and visible translation/context center together and recenter when toggled. Without a video ID the original text-only view remains. See the [approved layout](docs/design/ui/song-activity.md); playback availability is controlled by YouTube and sentence synchronization is not implemented.

Start the existing local database with `npm run db:start`, run `npm run api:admin` in one terminal, then `npm run dev` in another and open [Songs](http://127.0.0.1:4326/). Select a saved song, move through its sentences, and toggle Translation, Literal or Context. Change Light/Dark on the catalogue; click the original logo to return there. The activity does not scroll.

`npm run build` writes the static bundle to ignored `dist/frontend/`; `npm run preview` serves that bundle on the same local port (stop the dev server first). The UI reads only the local admin API; no provider request, AI run or database write is made. The [frontend guide](frontend/README.md) describes canonical API contracts, pagination and cancellation. No mock fallback remains.

## Temporary inspection

```bash
npm run setup:morphology
npm run setup:vocabulary
npm run inspect:song
```

Open [Song lab](http://127.0.0.1:4318/). Source preparation, morphology, Kaikki enrichment and local ELELex vocabulary evidence run automatically together. ELELex measurements do not assign learner levels. The inspector binds to loopback only, performs no AI or database writes and retains song-bearing results only in memory. Stop the process when finished. See [setup, retention and removal details](tools/song-inspector/README.md).

Only the Claude client requires the private API key described in [.env.example](.env.example). The inspector does not use that key. `npm run ai:stats` reads the content-free local usage ledger; logs and public morphology downloads remain ignored by Git.

## Automatic admin token processing

Run `npm run process:song` and open [Process a song](http://127.0.0.1:4325/). Enter an LRCLIB ID or paste lyrics. The independent coordinator runs ordinary enrichment, contextual identity recovery, ordinary enrichment again and essential missing-meaning review as needed. For an LRCLIB song, translation runs alongside word processing using GPT-6.2 Astra low and is saved against the same admin lyric revision. No broad AI enrichment or AI frequency runs here.

Validated AI checkpoints and successful dictionary lookups are reused privately under ignored `.local/token-runs/`. Results distinguish ready words, names, vocalizations, review and provider retries. See the [runner guide](tools/token-run/README.md) and [verification record](.ai/tasks/token-run-coordinator.md). The local runner now persists validated lexical records in private local PostgreSQL. Set it up with `npm run db:start`, `npm run db:generate`, and `npm run db:migrate`; see the [database guide](lib/database/README.md). Accepted dictionary records are checked before external processing. No production database is used.

## Local AI translation previews

The [temporary comparison guide](tools/translation-comparison/README.md) describes direct API and ChatGPT-authenticated Codex runs. See the [admin preview decision](.ai/knowledge-base/local-ai-preview.md) for the intended panel workflow. The comparison works locally; an admin Run button and song-orchestrator integration are not implemented. Starting a runner consumes model usage; viewing existing results does not.

## Saved admin translations

`npm run translate:admin -- 25101990` runs Astra 6.2 low with enforced structured output and saves the exact lyrics, natural/literal English and optional sentence explanations in admin-only PostgreSQL history. See the [admin runner guide](tools/admin-translation/README.md). This CLI remains available for explicit translation reruns; LRCLIB song processing now invokes translation automatically. Learner/API translation remains isolated.

## Read database data from the UI

Run `npm run api:read` for learner-safe reads on loopback 4327 and `npm run api:admin` for admin reads on loopback 4328. The [API guide](lib/api/README.md) lists every resource, pagination rules, generated OpenAPI and typed client examples. Reads never run AI or update the database. Saved full lyrics/translations are available only through the local admin listener; the current frontend is explicitly the local admin UI and consumes those saved reads. No login or production authentication is added.

## Validation

The [obsolete-project cleanup](.ai/tasks/remove-obsolete-project.md) records current checks and the recovery anchor. The old Gemini steps, JSON services/data, token models and memory-bank diagrams have been removed. They were disconnected from the new processing flow. Current contracts, Prisma design, Claude client, source adapters and inspector remain.

Earlier validation results are dated evidence in the task records, not current failures. Tests were removed on **2026-12-05**. The earlier 266-test result is historical; typechecking, formatting and structural checks remain available. Historical results and retired-test counts belong to the linked task records.

Frontend verification on **2026-12-05** with Node 20.19.0: typechecking, focused formatting, structure checks and the static build passed. Manual browser checks covered both themes and phone layouts. The final global formatting check found issues in concurrently added API files outside the UI change; see the [frontend task](.ai/tasks/song-activity-frontend.md) for the exact scope.

## Hosting

Public hosting remains [paused](.ai/knowledge-base/hosting.md). This backend branch is not a deployable product website; no deployment is part of local processing or this cleanup.

Admin reader integration verified on **2026-12-05**: live local catalogue/activity reads replace all frontend mock fixtures. Browser verification covers the saved 76-sentence activity, paged dictionary meanings, keyboard dismissal/navigation and both themes. See the [integration checkpoint](.ai/tasks/admin-ui-database.md) for scope and checks.
