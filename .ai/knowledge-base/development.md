# Development and verification

Evidence: configuration inspected on 2026-11-30. Dependencies and application checks were not run for the shared AI setup.

## Start safely

The [project README](../../README.md) is the canonical setup and historical check baseline. Use the Node version in [.nvmrc](../../.nvmrc) and the npm lockfile. Review [.env.example](../../.env.example) and [DatabaseConfig](../../lib/config/DatabaseConfig.ts) before launching data-dependent flows. Local mode currently needs a path correction; remote reads and AI enrichment access external services.

Available commands are defined in [package.json](../../package.json): `npm ci`, `npm run dev`, `npm test`, `npm run lint`, and `npm run build`. Only install dependencies or run services when needed for the authorized task. A documentation-only change can be checked through links, metadata, and diff review.

## Known baseline

The README records test failures, a lint setup prompt, and a build failure from the content route's schema import, checked on 2026-10-31. Those results are historical, not a new run. See the README for exact counts, revision, and environments; keep those details in one place.

[next.config.js](../../next.config.js) skips lint during builds and does not ignore TypeScript build errors. Build success would therefore not establish lint success. [jest.config.js](../../jest.config.js) configures the existing Jest/ts-jest checks.

## Record evidence

Keep actual checks and outcomes in the relevant task. Label failures as pre-existing only when supported by a baseline or investigation. Update this page or the README when setup or verification guidance materially changes. Do not turn known failures into a green status because this setup did not rerun them.
