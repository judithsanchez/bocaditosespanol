---
status: done
branch: codex/remove-frontend
updated: 2026-11-30
---

# Remove frontend and API frameworks

## Outcome and scope
Remove all frontend, API routes, and web frameworks. Preserve core processing, services, types, data, and existing tests. No replacement server, core bug fixes, or deployment. User subsequently requested a non-draft pull request, authorizing commit and push.

## Done when
- [x] Web UI, routes, framework configuration and dependencies removed.
- [x] Core source, types, data and tests preserved; existing checks run.
- [x] Current instructions and knowledge describe the core-only repository.

## Current checkpoint
Removed web adapters, assets, configuration and unused dependencies. Preserved all core processing, services, types, data and tests unchanged. Updated canonical instructions and current knowledge.

## Next step
Review the pull request before merging. Core repair is separate future work.

## Attempts and findings
2026-11-30: The API configuration and response helper had no consumers. Mongoose and node-fetch had no imports; services use JSON files and native fetch.

The first reduced-dependency test run exposed an implicit emoji-regex dependency in TokenFactory. Declared version 9.2.2 directly, matching the original lockfile, and reran checks; test counts returned to the historical baseline.

## Verification
2026-11-30, available Node 20.20.2 (the project pins 20.19.0; that exact version was not used):
- npm lockfile regeneration and clean installation succeeded with lifecycle scripts disabled.
- `npm test -- --runInBand`: 26 passed, 7 failed; 5 suites passed, 3 failed, matching the recorded baseline.
- `npm run typecheck`: 40 core errors, including obsolete schema types, missing processingState fixtures and an existing missing OllamaProvider export. Compared source diagnostics using the previous and new TypeScript options over the retained core: no new source errors.
- Retained dependency versions unchanged; locked package entries reduced from 633 to 296. No Next.js, React, styled-components or Next ESLint package remains.
- Git diff confirms retained core, types, tests and data unchanged. No live AI requests or data writes performed.
- Current documentation links, instruction symlinks and `git diff --check` verified.

## Research
None; local source inspection is sufficient.

## Knowledge impact
Updated [architecture](../knowledge-base/architecture.md), [features](../knowledge-base/features.md), [development](../knowledge-base/development.md), hosting recovery guidance, README and canonical instructions.

## Delivery
Delivery branch: `codex/remove-frontend`, targeting `master`. Non-draft pull request requested by the user. No merge or deployment authorized.
