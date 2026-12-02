---
status: done
branch: codex/data-model-design
updated: 2026-12-02
---

# Pair technical diagrams with worked examples

## Outcome and scope

The user prefers preserving formal technical charts and adding concrete, understandable examples beneath them. Restore OV-01's technical version and apply the paired presentation across the current atlas: technical chart first, then sample records or a narrated interaction. No schema, runtime, provider or retention changes.

## Done when

- [x] Restore the technical OV-01 chart without rewriting Git history.
- [x] Give each overview, ER and sequence chart a concrete worked example.
- [x] Label examples as illustrative, preserve field names and avoid claiming invented records or source coverage are real.
- [x] Render updated Mermaid, check links and review the documentation for the requested publication.

## Current checkpoint

The checkout was clean. The technical overview is restored from `0c9688b` as an ordinary file edit. The prior simplification commit remains in history. Example sentences are author-written illustrations, not lyrics or imported data. Short example IDs stand in for UUIDs; record views are selected fields, not complete write payloads.

All 11 original technical charts are preserved verbatim. Seven companion Mermaid examples and four narrated interaction walkthroughs now sit beneath their corresponding charts. The atlas guide records this paired convention; optional SVG exports were regenerated.

## Next step

The documentation change is complete. Continue using technical diagrams followed by concrete examples when expanding the atlas. No new product decision or runtime implementation is implied.

## Verification

2026-12-02: all 18 Mermaid charts rendered successfully. Source comparison confirmed that every original technical chart from `0c9688b` remains unchanged and each has one worked-example section. Checks passed for 50 local links, Markdown fences, SVG XML, whitespace, scoped changes and likely-secret patterns. Runtime code, schema drafts and dependency files are unchanged; application suites were not rerun and no test files were added.

## Knowledge impact

The atlas guide will record the paired technical-chart/example convention.

## Delivery

The user explicitly requested commit/push after the paired presentation change. The scoped checkpoint is on `codex/data-model-design`; Git commit and remote verification establish publication separately. No merge or deployment.
