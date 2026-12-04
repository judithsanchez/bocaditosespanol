# Database design atlas

Implementation follow-up, 2026-12-02: the [non-AI song coordinator](../../../lib/pipelines/song/README.md) now uses canonical contracts in `lib/contracts`; old TypeScript design paths remain compatibility exports. These charts still describe the target persistence/provider flow. Prisma migrations, persistent writers and AI integration remain unimplemented.

**Version 2 — D39–D44 aligned, 2026-12-02:** the current Prisma/Zod design and these charts now use independent topic statuses, minimum English-meaning/POS word availability and separate advance catalogue/on-demand lesson flows. [Alignment task](../../../.ai/tasks/backend-contract-alignment.md). No runtime integration or migration is implied.

**Version 2 · 2026-12-02 · Canonical design documentation, not deployed behavior.**

Mermaid is the authoritative, editable chart format and the default for discussion. SVG files are optional exports and visual-check artifacts, not replacements for Mermaid.

This atlas is the maintained visual reference for the agreed PostgreSQL/Prisma proposal. It combines formal entity–relationship diagrams with sequence diagrams and a small conceptual overview. Earlier workshop charts remain decision history; use this atlas for the current structure and interaction flow.

## Reading order

| Read | Charts | What they explain |
| --- | --- | --- |
| [System overview](overview.md) | OV-01–02 | Persistent versus temporary data, and how words and songs fit together. |
| [Database structure](entities.md) | ER-01–05 | All 23 named Prisma models, scalar fields, keys and relationships, split into readable subjects. |
| [Database interactions](interactions.md) | SEQ-01–04 | Local dictionary reads, initial enrichment, full-song preparation and owner adjustments. |
| [Completion review](review.md) | Decision audit | What is settled, what implementation still needs, and what is deliberately deferred. |

Source of truth for exact model declarations: [schema.prisma](../song-model/schema.prisma). Semantic rules and Zod/TypeScript links: [concrete fields and contracts](../../../.ai/knowledge-base/concrete-data-schema.md). Accepted decisions: [workshop register](../../../.ai/knowledge-base/database-design.md). Interaction arrows describe intended calls, not existing API routes.

## Technical charts and worked examples

Each formal chart is followed by a concrete example using ordinary words, sample records or a step-by-step scenario. Keep the technical chart intact: the example explains how to read it rather than replacing its field names or relationships. Seven companion Mermaid charts illustrate the overview and ER diagrams; the four sequence diagrams have narrated walkthroughs.

Examples use clearly labeled illustrative data and shortened IDs, never real lyric records. Explain any omitted rows, unconfirmed relationships or unfinished assessments. The schemas and technical diagrams remain authoritative.

## Diagram conventions

- ER diagrams use crow's-foot cardinalities. Field lists include all scalar fields for models owned by that chart; reference-only boxes are detailed elsewhere. Composite keys and publication rules appear in adjacent text.
- Sequence diagrams show who reads/writes, where validation belongs, and which outcomes must remain temporary. A provider box does not imply one new AI call.
- Logical many-to-many relations omit Prisma-generated join-table names. The 23 models are not the final count of physical SQL tables.
- Dictionary translations are reusable word meanings. Sentence translations and lyric occurrences are temporary activity data and have no persistent model.
- Proposed storage behavior is not evidence that logs, existing JSON services or future database writers enforce it yet.

## Maintenance and exports

Edit the Mermaid blocks in these Markdown files and review them against the Prisma schema and accepted decisions in the same change. Do not edit generated SVGs directly. When fields/relations change, update the owning ER chart, key lists and interaction rules that depend on them. Keep diagram IDs stable so documentation can link to them.

The [Mermaid CLI](https://github.com/mermaid-js/mermaid-cli) supports rendering Markdown diagram blocks to SVG. Exports for this version use pinned CLI 11.12.0 in isolated temporary tooling, without changing project dependencies. Generated views are available for [the overview](rendered/overview.md), [all ER diagrams](rendered/entities.md) and [the interaction sequences](rendered/interactions.md). After rendering into this subdirectory, adjust prose links one directory upward; SVG image links remain local. Rendering validates syntax; schema parity and semantic review are separate checks recorded in the [atlas task](../../../.ai/tasks/database-design-atlas.md).
