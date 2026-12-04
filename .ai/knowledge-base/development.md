# Development and verification

Verified commands on 2026-12-03. See the [README](../../README.md) for setup and [cleanup task](../tasks/remove-frontend.md) for executed checks.

Use [.nvmrc](../../.nvmrc), npm and the lockfile. Commands are `npm ci`, `npm run test:song`, `npm run typecheck:song`, `npm test`, and `npm run typecheck`. The focused commands cover the replacement song pipeline; full commands still include all retained legacy code. Jest/ts-jest is retained in [jest.config.js](../../jest.config.js); TypeScript checks `lib/**/*.ts`, including existing tests, using Node and Jest types. No web build, lint framework, dev server or replacement test framework remains.

Review [.env.example](../../.env.example) and [database configuration](../../lib/config/DatabaseConfig.ts) before data-dependent flows. Local paths need review; remote reads and AI enrichment access external services. Mocked tests do not verify live AI or persistence.

Historical test failures are documented in the README. Removed web build/lint failures no longer apply; retained core failures must be assessed separately. Do not interpret removal of the web adapter as repair of core schema drift. Keep actual outcomes in task checkpoints and distinguish historical evidence from new runs.

2026-12-03: 78 replacement tests pass offline and focused type checking passes. Full Jest: 99 passed / seven existing failures. Full TypeScript: 23 existing legacy diagnostics (29 before deleting replaced modules). See the [cleanup evidence](../tasks/legacy-cleanup-unit-tests.md). New unit fixtures use synthetic text; no saved lyrics, live requests or paid calls.

2026-12-04 current baseline: all 114 tests / 15 suites pass with network denied; full TypeScript passes. Legacy failures above are resolved by the [core fixes](../tasks/remaining-core-checks.md). The [temporary inspector](../../tools/song-inspector/README.md) runs via `npm run inspect:song`; its TypeScript and synthetic tests are included in full checks. It is independent of product frontend work.
