# Architecture

Verified by source/dependency inspection on 2026-12-04 during [obsolete-project cleanup](../tasks/remove-obsolete-project.md). The disconnected old application stack is removed; Git history is its recovery source.

| Area | Responsibility | Source |
| --- | --- | --- |
| Admin UI | Plain TypeScript/CSS catalogue and sentence activity; shared typed client reads local admin API with pagination and cancellation; no browser Prisma client | [Frontend](../../frontend/README.md) |
| Song processing | Source preparation, injected lexical enrichment, catalogue/lesson planning, validated completion and bounded memory reuse | [SongOrchestrator](../../lib/pipelines/song/README.md) |
| Non-AI evidence | Apertium discovery, UniMorph paradigms, Kaikki meanings and source provenance | [Linguistics](../../lib/linguistics/README.md) |
| Schemas/types | Canonical Zod validation and inferred TypeScript types | [Contracts](../../lib/contracts/) |
| Claude integration | Direct client, validation callback and content-free usage/cost ledger; not wired into song analysis | [Claude client](../../lib/ai/README.md) |
| Developer inspection | Loopback HTTP server, LRCLIB retrieval and searchable transient word cards | [Inspector](../../tools/song-inspector/README.md) |
| Local persistence | PostgreSQL/Prisma dictionary and isolated admin source/translation history | [Database runtime](../../lib/database/README.md) |
| Read API | Separate local learner/admin listeners, validated projections, pagination and browser client | [Read API](../../lib/api/README.md) |

The coordinator owns sequencing and validates reports while external I/O is supplied through injected providers. The inspector supplies morphology and Kaikki on every load, with word-only requests and provider memory caches. Contextual recognition, sentence translations, learning insights and accepted dictionary publication remain pending. A pending plan is not a completed lesson.

The current code does not use the old JSON files, machine-specific database path, Gemini provider, token models or prompt factories. There is no compatibility layer to those removed APIs. The frontend was connected to the local admin read API on 2026-12-05; synthetic fixtures were removed. It is not deployed. The production ingestion service remains unimplemented; the inspector is a separate temporary development tool.

Verified 2026-12-05: the local [read API](../../lib/api/README.md) retrieves persisted dictionary data and saved admin activity without processing or writes. The learner registry excludes admin resources and candidate records; the admin listener is loopback-only, not production authentication. Earlier pending persistence/translation statements above describe the cleanup baseline. The frontend directly consumes AdminActivity with nullable translations and lazily fetched dictionary meanings. It does not reconstruct a learner activity from saved admin translations.

Verified 2026-12-05: [shared word resolution](../../lib/database/word-links.ts) serves admin activity, both dictionary APIs and database-first lexical reuse. It combines exact matches with saved colloquial-spelling associations, constrains targets by lemma/POS and normalizes typographic apostrophes. Admin can inspect suggested links; learners/reuse consume confirmed links. The [association task](../tasks/associated-word-meanings.md) records the owner-confirmed example and verification.
