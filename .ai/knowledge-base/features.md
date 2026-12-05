# Feature inventory

Source/dependency review: 2026-12-04. Executed validation is recorded in the [cleanup task](../tasks/remove-obsolete-project.md).

| Capability | Current implementation | Limit |
| --- | --- | --- |
| Source preparation | LRCLIB plain/LRC adapter, source-preserving tokenization, reviewed display-only routing | Mechanical segmentation; no automatic language detection |
| Lexical evidence | Apertium, UniMorph and adopted Kaikki enrichment | Source alternatives, not exhaustive coverage or contextual selection |
| Song planning | Catalogue/lesson workflows, grammar aggregates, excerpt selection and batch validation | Topic recognition and AI results must still be supplied |
| Developer UI | Single searchable word list with inline source/grammar/dictionary/form details | Local temporary inspector, not the learner interface |
| Claude usage | Direct client and ignored content-free accounting | Not connected to the song pipeline |
| Data contracts | Zod/inferred types and current Prisma design | No accepted dictionary writer or deployed database |

The old frontend, Gemini enrichment stack, JSON services, test snapshots and legacy token models are removed. No retained old module supplies translations or persistence implicitly. Current [product intent](product-intent.md) describes the future learner experience. Hosting remains [paused](hosting.md).
