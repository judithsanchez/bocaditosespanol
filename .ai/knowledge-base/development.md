# Development and verification

Verified configuration on 2026-11-30. See the [README](../../README.md) for setup and [cleanup task](../tasks/remove-frontend.md) for executed checks.

Use [.nvmrc](../../.nvmrc), npm and the lockfile. Commands are `npm ci`, `npm test`, and `npm run typecheck`. Jest/ts-jest is retained in [jest.config.js](../../jest.config.js); TypeScript checks `lib/**/*.ts`, including existing tests, using Node and Jest types. No web build, lint framework, dev server or replacement test framework remains.

Review [.env.example](../../.env.example) and [database configuration](../../lib/config/DatabaseConfig.ts) before data-dependent flows. Local paths need review; remote reads and AI enrichment access external services. Mocked tests do not verify live AI or persistence.

Historical test failures are documented in the README. Removed web build/lint failures no longer apply; retained core failures must be assessed separately. Do not interpret removal of the web adapter as repair of core schema drift. Keep actual outcomes in task checkpoints and distinguish historical evidence from new runs.
