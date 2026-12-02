<!-- Generated from ../overview.md; edit the Mermaid source and regenerate. -->

# System and storage boundary

Atlas version 1, 2026-12-02. This is the target architecture; the retained processing core has not been connected to Prisma. [Atlas guide](../README.md).

## OV-01 — What persists and what stays temporary

![diagram](./overview-1.svg)

Only independent dictionary translations persist. Whole-sentence translations, source sentences, occurrence positions, raw provider responses and sentence-derived insights stay out of the database, durable queues and logs. D37 adds that uncertain canonical identity/POS never creates a provisional dictionary record. The existing narrow owner-selected browser source-excerpt exception remains separate from this database design; it never permits durable translation caching.

The processing box does not define a new AI call or a fixed call count. Existing required enrichment responsibilities must be preserved when adapters are implemented. Normal dictionary reads reuse locally stored forms and grammar.

## OV-02 — How the stored pieces fit

![diagram](./overview-2.svg)

This is a conceptual map, not a foreign-key diagram. Follow [the ER diagrams](../entities.md) for exact fields and cardinalities. A form can have several analyses, and the same spelling can refer to different entries. Word links do not store lyric positions or a complete ordered token list.
