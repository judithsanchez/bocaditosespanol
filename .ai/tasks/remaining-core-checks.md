---
status: done
branch: codex/data-model-design
updated: 2026-12-04
---

# Fix remaining core checks and remove unused legacy code

## Outcome and scope

Make the full existing Jest suite and strict TypeScript check pass. Correct production bugs where assertions expose them, update stale tests/types without weakening validation, and remove code with no remaining purpose/callers. Keep unreplaced AI enrichers and JSON services; no provider integration, real data access, migration, commit or push. Preserve earlier uncommitted work.

## Done when

- [x] Full tests and type checking pass on pinned Node, with offline test execution.
- [x] Regression tests cover corrected behavior using synthetic fixtures.
- [x] Unused legacy definitions removed without dangling imports or suppressed errors.
- [x] Current validation and remaining integration limits documented.

## Current checkpoint

Baseline reproduced: 99 passes / seven failures; 23 type errors. Cognate change timestamps are wrong; sense fallback IDs can collide. Log assertions are stale. Legacy input fixtures reference removed interfaces and omit required processing state. Insights provider input incorrectly claims to be a complete stored sentence. Grammar schema combines incompatible discriminants. Ollama export points at a nonexistent module.

## Verification — 2026-12-04

Pinned Node 20.19.0: all 111 tests pass across 14 suites with network access denied; full `npm run typecheck` passes. Added five regression cases; no existing tests removed. Cognate timestamps now change with changed facts, generated sense IDs use UUIDs while supplied IDs remain intact, and insights payloads have their own partial type while local sentence state is preserved. Fixed the noun/adjective property-key union without altering the provider schema.

Replaced the large lyric fixture with small synthetic typed examples. Updated legacy service/test fixtures to current metadata and processing-state contracts. Removed nonexistent Ollama export, unused content-processor declarations, old frontend learning-mode/response contracts, duplicate request interfaces, unused log/test constants and obsolete migration commentary. AI enrichers and JSON services remain because replacement integration is pending.

## Next step

Core checks are complete. Follow the separately requested temporary inspector task; no commit, push, deployment, database or paid AI operation occurred.
