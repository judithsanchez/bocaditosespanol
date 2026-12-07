# Bocaditos de Español

A Spanish-learning project built around songs, currently under active refactor. It prepares song text, analyzes Spanish word forms and dictionary evidence, and shows the results in a local admin interface.

## Project structure

- `frontend`: local admin catalogue and sentence activity.
- `lib/pipelines/song`: song preparation and processing steps.
- `lib/api`: local database read API and typed clients.
- `lib/contracts`: Zod schemas and inferred TypeScript types.
- `lib/linguistics`: Apertium, UniMorph and Kaikki adapters.
- `lib/ai`: AI client and local usage accounting.
- `lib/database`: local PostgreSQL setup; the Prisma schema is in `prisma/`.
- `docs/design`: UI and database design references.

## Development

Use the Node version in `.nvmrc`, npm and the committed lockfile:

```bash
nvm use
npm ci
npm run typecheck
npm run format:check
npm run check:structure
```

Copy `.env.example` to `.env` and fill in your own values where a workflow needs them.

## Running locally

```bash
npm run db:start
npm run db:generate
npm run db:migrate
npm run api:admin   # in one terminal
npm run dev         # in another
```

Then open http://127.0.0.1:4326/.

## Status

Work in progress. Public hosting is paused.
