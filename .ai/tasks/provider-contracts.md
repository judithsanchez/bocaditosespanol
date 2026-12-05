---
status: done
branch: codex/data-model-design
updated: 2026-12-04
---

# Uniform external provider contracts

## Outcome and scope

Research official OpenAPI/schema availability for the five current integrations. Organize provider contracts under one providers directory with raw schemas, inferred types and upstream provenance. Replace duplicated manual shape checks with Zod while retaining request coverage, grammar mapping, integrity checks, safe errors and transient-data boundaries. Reuse official Anthropic SDK types; no new AI analysis integration, provider requests with song data, schema generator, dependencies, database writes or commit/push.

## Done when

- Official contract sources and availability limits are recorded and linked from each provider folder.
- Apertium and UniMorph validate raw records with named Zod schemas before mapping.
- Kaikki, LRCLIB and Anthropic contracts follow the same provider organization and consumers use them.
- Existing tests/typecheck and focused malformed-response checks pass; file links/imports resolve.

## Current checkpoint

Completed locally on 2026-12-04. All five integrations have folders under `lib/contracts/providers/`, named raw Zod schemas/inferred types and `upstream.json` provenance. Kaikki/LRCLIB contracts moved with consumer imports and documentation. Apertium validates raw response tuples before native parsing; UniMorph validates raw TSV tuples once per streamed row before mapping. Shared morphology/domain output contracts remain unchanged.

Anthropic reuses the pinned SDK API types and validates the consumed envelope/usage projection. Wrong-shaped cache/tool metadata now fails closed to unknown accounting; invalid envelopes are rejected through the existing output-validation path. The original SDK message remains transient input to the caller's required task-output validator. This does not implement song AI analysis or validate the entire SDK content-block union.

### Verification

- Node 20.19.0: 153 tests / 12 suites passed with network denied, including eight added malformed Apertium/UniMorph cases in the existing test file.
- Strict runtime and design-compatibility compilation passed.
- 78 focused offline checks passed for all five raw contracts, field stripping, malformed accounting and unknown tool/geography/caching costs.
- Contract import/link audit passed: 267 modules, no missing imports, internal barrel imports or cycles; contract-index links resolve.
- Synthetic performance probe: 100,000 TSV tuple validations in 53 ms; this is not a whole-dataset benchmark.
- Fresh inspector compilation/startup, assets and idle dictionary status passed on a separate loopback port without processing a song.
- `git diff --check` passed. No dependencies, migrations, application data writes, live provider-data calls or paid AI requests.

### Attempt note

The first folder-move pass resolved imports against files after earlier moves, leaving some old paths. Typecheck/tests exposed these immediately. Imports were corrected using their original absolute destinations; subsequent full checks passed. Future bulk moves should resolve the entire import map before modifying paths.

## Next step

No implementation work remains in this task. Browse the provider index and provenance files. Changes are uncommitted; no commit/push requested.

## Research

[Provider contract sources](../research/provider-contract-sources.md).

## Knowledge impact

Updated provider/source research, contract indexes, schema ownership, provider boundary documentation and current test baseline. Earlier uncommitted schema-separation work is preserved.
