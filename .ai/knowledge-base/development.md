# Development and verification

Owner decision, 2026-12-05: remove all tests and Jest tooling for now. Do not create or run tests unless explicitly requested again. Earlier test results in task records are historical.

Use Node 20.19.0, npm and the lockfile. Available checks: `npm run typecheck`, `npm run typecheck:song`, `npm run format:check` and `npm run check:structure`. The temporary inspector runs through `npm run inspect:song`; live provider requests are separate from these checks.

The owner creates and merges the PR. After that merge, verify the remote default branch and continue directly there (the owner calls it master). Do not switch before the merge or discard local changes.
