---
status: done
branch: codex/data-model-design
updated: 2026-12-04
---

# Code and documentation cleanup

## Outcome and scope

Owner requested all findings from the organization review fixed, committed and pushed: current-state documentation, consistent readable formatting, removal of six obsolete design re-export files, and repeatable provider/accounting regression tests. Include the preceding uncommitted schema/provider refactors. Preserve data/AI boundaries and use the existing Jest/TypeScript setup.

## Done when

- READMEs describe current behavior and link historical results to task records.
- Formatting is consistent and repeatable through a pinned development formatter.
- Design re-exports are removed and all consumers/documentation point to canonical contracts.
- Important raw-provider/accounting checks run through npm test with synthetic offline data.
- Tests, typechecks, formatting and documentation/import checks pass; reviewed changes are committed and pushed to the current branch.

## Current checkpoint

Completed and published on 2026-12-04. Removed six design re-export files and redirected references to canonical contracts. Consolidated current READMEs and linked older measurements to their task records. Added pinned Prettier 3.10.2, format/check scripts and an offline documentation/import checker. Formatted source, tests, scripts and root configuration.

Added four Jest suites with 89 tests for raw provider contracts, conservative pricing, credit/ledger integrity and the tracked Claude boundary. Tests use synthetic input and owned temporary ledgers; only SDK transport is replaced. The initial typed SDK fixture omitted newly required nullable response fields; typecheck caught this and the fixture now conforms to the pinned SDK without type assertions.

### Verification

Node 20.19.0: 242 tests / 16 suites passed with network denied; full typecheck, format check and structural check passed. Structural check covered 118 Markdown files and 268 contract modules, with no broken local file targets, missing imports, contract cycles or internal barrel imports. External URLs and Markdown anchors are outside that check. No real lyric/provider-data/AI request or user-ledger read was made.

The final diff review found a stats-command regression introduced when `usage.ts` gained cross-folder schema imports: inferred TypeScript output moved but the CLI still loaded the old path. The CLI now supplies an explicit project `rootDir` and loads the corresponding output path. A fresh-workspace CLI test compiles real source and runs stats with an empty temporary ledger, preventing stale build files from hiding this regression.

Fresh inspector startup/assets/status passed without provider-data requests. Formatter-only changes in eight existing runtime/UI/script modules were compared as normalized syntax trees and matched. The package diff adds only pinned Prettier 3.10.2.

## Next step

No remaining work in this cleanup. Future feature work continues on the existing branch.

## Knowledge impact

Update current development commands and contract ownership notes; preserve historical evidence in tasks.

## Delivery

Implementation committed as `a007001bfde6df02a0e73833a2bd84ad3077277b` and pushed successfully to `origin/codex/data-model-design`. The worktree was clean after that push. This follow-up records completion; no deployment or AI/provider-data request occurred.
