---
status: done
branch: codex/data-model-design
updated: 2026-12-04
---

# Separate contract schemas

## Outcome and scope

Owner requested explicit separation of all contract schemas, even small ones, and a browsable file list. Organize by domain with one named schema per file, POS-specific grammar files, colocated inferred types and separate validation/projection helpers. Update consumers and documentation; remove superseded monolithic implementations.

Preserve validation behavior, payloads, public symbol names and storage boundaries. No provider requests, AI, migration, generated Prisma client or commit/push requested.

## Done when

- Contract schemas and meaningful nested records have focused files and direct imports without circular dependencies.
- Existing checks pass; structural parity and focused grammar behavior checks verify the extraction.
- Contract README provides the actual file map with clickable links.

## Current checkpoint

Completed 2026-12-04. Removed eight monolithic contract modules; 232 focused modules now cover domain records, individual POS/features, nested results, provider wire formats and content-free AI accounting. Sixteen domain/subdomain barrels provide exports; runtime implementations use leaf imports. Each concrete schema has a colocated inferred type. Existing design paths remain thin compatibility exports.

Schemas formerly embedded in Kaikki, morphology candidate projection, source/LRCLIB preparation, grammar recognition, excerpt policy, batching and Claude usage now live under `lib/contracts/`. Provider parsing/retained-field rules and runtime orchestration are unchanged. The contract README and per-folder indexes link every file.

### Verification

- 145 existing tests / 12 suites passed with network denied on Node 20.19.0.
- Strict runtime typecheck and separate compilation including design compatibility exports passed.
- 76 original exported schemas plus 16 provider/pipeline/accounting schemas retained their structures and all 920 synthetic parse outcomes.
- All 248 contract modules (232 focused modules + 16 barrels) checked for missing imports and dependency cycles; no internal barrel imports or cycles.
- Every relative link in the contract indexes resolves.
- Fresh inspector compilation/startup on a separate loopback port, static assets and idle dictionary status passed. No song/provider/AI requests.

### Extraction note

The first mechanical extraction missed shorthand-property dependencies such as `id`, `person` and `text`. Typecheck identified them; explicit imports fixed the issue before parity checks passed. Use compiler symbol resolution for shorthand value symbols when repeating this approach.

## Next step

Owner can browse `lib/contracts/README.md`. No implementation work remains in this refactor. Commit/push was not requested.

## Knowledge impact

Updated contract-location references, the schema ownership note, knowledge index and project README. No product, persistence or provider behavior changed.

## Delivery

Local changes only; no publication requested.

## Subsequent cleanup

The [provider-contract task](provider-contracts.md) moved external schemas beneath `providers/`. The [code/documentation cleanup](code-docs-cleanup.md) subsequently removed the six design re-exports and added repeatable formatting/structural checks and provider/accounting regression tests. Counts above describe this earlier extraction checkpoint.
