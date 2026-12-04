# Development and verification

Reviewed 2026-12-04 during [obsolete-project cleanup](../tasks/remove-obsolete-project.md).

Use Node 20.19.0 from `.nvmrc`, npm and the lockfile. `npm test -- --runInBand` and `npm run typecheck` cover the retained backend and inspector tests. `npm run test:song` and `npm run typecheck:song` focus on song processing. Tests use synthetic inputs and can run with network denied. No web build or lint framework is installed.

`npm run setup:morphology` verifies/downloads the public pinned UniMorph snapshot. `npm run inspect:song` starts the loopback-only inspector, which fetches LRCLIB and queries Apertium/Kaikki for standalone lexical evidence. These live source lookups are separate from offline validation; neither calls AI nor writes a database.

The Claude client uses the private environment key described in [.env.example](../../.env.example); it is not yet part of song processing. There is no legacy local-file mode, Gemini configuration or machine-specific database directory. Old JSON snapshots are recoverable in Git history and are not used as fixtures.

Use the [README](../../README.md) for commands and the [task board](../tasks/README.md) for dated results. Removed legacy tests are not current test coverage; successful checks do not establish linguistic completeness or future AI quality.
