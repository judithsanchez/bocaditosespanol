---
status: done
branch: codex/data-model-design
updated: 2026-12-02
---

# Align backend design contracts with D39–D44

## Outcome and scope

Update isolated Prisma/Zod/TypeScript design artifacts and their canonical diagrams for independent grammar-topic results, minimum word availability, isolated failures and advance catalogue versus on-demand lesson preparation. Preserve all earlier user edits. No runtime integration, provider calls, migration, project commit/push or new test files/frameworks.

## Done when

- [x] Per-topic statuses preserve supported counts and distinguish zero from unavailable.
- [x] Word availability requires supported English meanings + POS independently of contextual resolution and optional enrichment.
- [x] Failed words coexist with a ready lesson; required lesson results cannot be omitted.
- [x] Catalogue discovery and song-selected lesson requests have separate source-free contracts; activity data remains memory-only.
- [x] Prisma/TypeScript validation, focused inline checks and relevant diagram checks pass; documentation reflects actual evidence.

## Current checkpoint

Draft contracts and diagrams now implement D39–D44. Grammar aggregation uses explicit per-topic outcomes; word availability uses supported meanings/POS independently of optional enrichment. Catalogue and lesson preparation have separate request/result contracts. The retained application is unchanged.

## Next step

No remaining work in this task. Runtime integration, adapters, selection rules, database enforcement and migrations remain future implementation work.

## Verification

- Strict isolated TypeScript compilation and Prisma 7.10.1 validation/format passed on Node 20.19.0.
- 88 inline checks passed: mixed topic results, zero/null counts, dictionary minima, optional failures, contextual ambiguity, isolated word failures, translations, identity/span validation, filter/request correlation and parity across all 17 Prisma/Zod enums. No test files or frameworks added.
- First negative-input check exposed a pre-existing refinement calling a throwing parser while checking duplicate translations. Nonthrowing normalization now lets invalid blanks produce validation failures.
- All 18 Mermaid SVG exports parse; revised charts rendered with Mermaid CLI 11.12.0. ER fields match all 23 Prisma models and 118 scalar fields, including nullability. Visually inspected the revised song ER and lesson sequence charts. Unchanged chart exports retain their previous bytes.
- Markdown links/fences and whitespace checked. No changes to runtime, package/configuration or data files. Full application tests/typecheck were not run; existing README baselines remain separate from these isolated draft checks.
- Prior documentation changes and original answers preserved.

## Knowledge impact

Updated concrete schema, song model, topic catalogue, current product intent and design atlas. Sanitized architecture maintenance note saved in the private operational repository. Learning capture for `separate-partial-availability-from-enrichment-completion` queued because that repository has unrelated changes; no commit/push attempted.

## Delivery

The owner authorized committing and pushing the completed documentation and design changes on 2026-12-02. Delivery targets `codex/data-model-design`; Git records the commit and remote state. No database contact, merge or deployment is included.
