---
status: done
branch: codex/data-model-design
updated: 2026-12-04
---

# Remove obsolete project remnants

## Outcome and scope

Owner requested removal of old-version documents, diagrams and code, followed by commit and push. Remove the disconnected Gemini steps/factories/provider, old token/content models, JSON readers/writers/configuration and test snapshots, old helpers/assets, superseded diagrams and memory bank. Remove dependencies used only by that stack.

Keep the current song pipeline, contracts, morphology/Kaikki, Claude accounting, inspector, current Prisma/design atlas, product decisions and relevant research. Keep recent task history as dated evidence with working historical links. No AI, deployment, runtime database migration or Git history rewriting.

## Done when

- Removed modules have no retained code consumers; no stale runtime exports/imports or orphan dependencies remain.
- Current documentation describes the new backend and points historical evidence into Git history.
- Offline tests, strict typecheck, syntax and local documentation links pass; current inspector still runs.
- Publication is tracked separately under Delivery; implementation completion requires the checks above.

## Current checkpoint

Removed all 72 audited obsolete files, including nine diagrams and three unused JSON snapshots. Retired the disconnected Gemini stack and seven test suites (33 tests), old configs and import aliases. Removed two unused npm packages. Current backend, inspector, Claude accounting, product decisions and Prisma/design atlas remain. Current knowledge pages were rewritten, and nine historical links now resolve to verified Git revisions.

## Next step

Publish the validated cleanup as authorized; no further implementation work remains.

## Verification

Before removal: zero retained-to-removed imports across the audited boundary. After removal: all 57 retained tracked TypeScript/JavaScript files have resolvable local imports; no obsolete runtime package/config references remain.

2026-12-04: 145 tests / 12 suites pass with network denied; strict typecheck and inspector JavaScript syntax pass. The lower total reflects 33 obsolete tests removed with their implementation, not disabled current coverage. Fresh inspector compilation/startup, HTML, word-view asset and dictionary progress endpoint pass on a temporary loopback port without source/provider requests. No missing local Markdown links; diff whitespace checks pass. Current Prisma/design files are unchanged.

## Knowledge impact

Updated current architecture, storage, data model, feature, development and orchestration pages plus the knowledge index and shared instructions. Product/learning requirements remain; retired implementation evidence is linked into Git history.

## Delivery

Commit and push authorized on 2026-12-04. Recovery anchor before cleanup: b6d8f4b2041effa2b9a8edc9f30b206d3af2d774.
