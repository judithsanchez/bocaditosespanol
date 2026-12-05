---

Implementation observations below are historical. The old code was removed on 2026-12-04; source links use the corresponding Git revision. Current contracts and design are in `lib/contracts` and `docs/design`.
status: complete
created: 2026-12-01
last_checked: 2026-12-01
---

# Relational or document storage for the future dictionary?

## Purpose and status

Recommendation for discussion: PostgreSQL with Prisma, relational identities/relationships plus narrowly scoped, validated JSONB for variable grammar and immutable dictionary revision payloads. Not an accepted database decision or implemented schema. No installation, migration, AI request, dataset mutation, commit or push was performed for this investigation.

Reviewed latest `master` at `5c5ed6c`, including merged MR #17. At the time of the initial review, the original development checkout was dirty and preserved; a clean review worktree was fast-forwarded to master, then switched to `codex/data-model-review`. The initial research was standalone. Later, the user authorized stashing the original edits and starting `codex/data-model-design`; the design task records that current state. The subsequent [database design task](../tasks/database-model-design.md) uses these findings; its diagrams remain proposals until agreed.

## Project evidence

- [Data model](../knowledge-base/data-model.md): distinct written-form entries; multiple senses; all meanings visible; Spanish source language; no required sentence-specific sense selection.
- [Dictionary evolution](../knowledge-base/dictionary-evolution.md): canonical expressions linked to component words, inflection/derivation relationships, sense-level region/register/cognate labels, incremental category enrichment, revisions/rollback, owner comments and unordered song references. Initial enrichment readiness is required; later relationship work is separate. Uncertain candidates are not established entries.
- [Storage](../knowledge-base/storage.md): temporary JSON and testing-only records, no legacy migration requirement. Its earlier non-relational direction is being reconsidered, not silently superseded.
- [Retention decision](../knowledge-base/decisions/lyric-retention.md): the accepted excerpt/localStorage exception supersedes older memory-only excerpt statements in storage/dictionary notes. No server lyric/excerpt storage, reconstructable ordered song-word mappings, learner progress or learner saved-word collection. Independent vocabulary and catalogue/source IDs can persist. Excerpt selection metadata and cache policy details remain open.
- [Learning insights](../knowledge-base/learning-insights.md): coherent context-aware learning units, literal/natural translations and optional insights are transient. Repeated text is not necessarily the same semantic occurrence.
- [Token types](https://github.com/judithsanchez/bocaditosespanol/blob/1992cb98b74d8eb0324f3882d8b597ac39397272/lib/types/token.ts) duplicate Zod and interfaces: word timestamps are required in Zod but optional through the interfaces; initial/final words share the same discriminator. Sense-level labels and expressions are not represented. [Sense types](https://github.com/judithsanchez/bocaditosespanol/blob/c265ca91e7f67a6914794267fec9e9a4aee00bdc/lib/types/sense.ts) and [parts of speech](https://github.com/judithsanchez/bocaditosespanol/blob/f26171796658b4ef877d524f86375d6ff8ecbfa0/lib/types/partsOfSpeech.ts) export different structures with the same `senseSchema`/`ISense` names.
- [Grammar response factory](https://github.com/judithsanchez/bocaditosespanol/blob/da47b2984f88d6cf6c52c2a9e1395b974be9ede7/lib/factories/GrammaticalEnrichmentSchemaFactory.ts) returns top-level grammaticalInfo while the [consumer](https://github.com/judithsanchez/bocaditosespanol/blob/da47b2984f88d6cf6c52c2a9e1395b974be9ede7/lib/pipelines/steps/GrammaticalEnricherStep.ts) searches nested senses. This existing contract mismatch cannot be fixed by choosing a database.
- Read-only aggregate inspection of local test JSON: 630 word entries, 805 senses, 148 words with multiple senses; no sense has a grammaticalInfo field. These fixtures do not establish a complete future grammar contract. No dataset content is copied here.
- Prisma is not installed. The lockfile has Zod 3.24.2 and TypeScript 5.8.2; Node is pinned to 20.19.0. No dependency change is authorized by this note.

## External evidence checked 2026-12-01

- [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html): unique and foreign-key constraints can enforce identity and references. This fits avoiding duplicate entries and dangling sense/expression references; linguistic accuracy remains an application/evaluation concern.
- [PostgreSQL JSON types](https://www.postgresql.org/docs/current/datatype-json.html): JSONB supports nested data and indexes. It provides flexibility inside a relational database; it does not itself validate a grammar-specific shape.
- [Prisma v7 relations](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/relations) and [transactions](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions): related writes can be committed atomically. Proposed application: validate an enrichment candidate before a short transaction publishes a revision and its associated changes. Do not hold a transaction open during AI calls.
- [Prisma v7 JSON fields](https://www.prisma.io/docs/orm/v7/prisma-client/special-fields-and-types/working-with-json-fields): supports JSON fields, but generic JSON types are not the domain-specific grammar contract. Use Zod at that boundary.
- [Prisma release status](https://www.prisma.io/docs/orm/release-status): v8 is currently a release candidate; v7 remains supported; v6 support ended 2026-11-19. v7 has no MongoDB support. [Current database matrix](https://www.prisma.io/docs/orm/supported-databases) describes MongoDB as early access for v8 and lacking client transactions (driver sessions are a workaround). These are Prisma/version limitations, not a claim that MongoDB itself lacks transactions. Prefer an explicitly pinned supported stable Prisma/PostgreSQL path; recheck before installation.
- [Zod basics](https://zod.dev/basics): runtime parsing and inferred TypeScript types allow schemas to define boundary contracts without hand-maintained duplicate interfaces. Current docs describe newer Zod; this review does not require or perform an upgrade.

## Proposed domain structure

| Concept | Proposed representation |
| --- | --- |
| Dictionary entry | Stable application-owned ID; word or expression kind; normalized form and explicit normalization/uniqueness rules |
| Sense | Own stable identity and entry reference, translations, part of speech, meaning-specific usage/register/cognate information |
| Regional usage | Sense-to-region records, with unknown distinct from globally used |
| Forms and relationships | Explicit typed entry/analysis links; preserve written forms and multiple possible analyses rather than assume one surface form has one lemma |
| Expressions | Canonical expression entry, linked component words and variant mappings; component order belongs to the independent expression, never to song reconstruction |
| Catalogue/discovery | Recording/source metadata and unordered selected entry/sense-to-song associations; no lyric text or full occurrence index |
| Feedback and revisions | Owner comments, immutable accepted dictionary revisions and per-category enrichment evidence; no raw lyric-bearing prompts/responses |
| Variable grammar | Versioned, Zod-validated JSONB discriminated by part of speech initially; promote fields needed for filtering/integrity to columns or child tables |
| Learning activity | Separate transient contract for source occurrences, context, translations, insights and readiness; eligible excerpts may use owner-controlled browser cache |

Keep directly queried relationships and identities outside JSON. Candidate/published revision status and validation evidence must be explicit. A boolean false cannot mean both not-analyzed and analyzed-negative. Confirmed uncertainty is distinct from a failed request. Do not materialize independent tense/person/mood lists as though every combination were valid; represent coherent analysis alternatives. Sense splitting/merging and revision references need an explicit policy before implementation.

## Why relational is the recommendation

Expected queries traverse shared entities: all senses of a form, expressions containing a word, a word's related inflections, regional meanings linked to catalogue items, incomplete enrichment categories, and revisions with relevant feedback. In a document design, embedding everything makes reuse and revisions duplicate data; referencing shared documents is possible but shifts much integrity and lifecycle handling into the application. MongoDB would suit mostly independent entry documents fetched/replaced as units with few cross-entry constraints. Current requirements are richer than that. No scale evidence establishes a need for sharding, a graph database, or a second database.

The recommendation is based on relationships, consistency and operational fit, not an unmeasured speed/cost claim. PostgreSQL needs schema migrations and deliberate joins; JSONB should avoid a table explosion for variable grammar, not become an unvalidated dump of all AI results. Real query volumes and hosting budgets are unknown.

## AI, Zod, Prisma and frontend boundary

Agree the domain model and allowed retention first. Derive an AI response schema per operation, validate responses with Zod and expected-ID/coverage checks, then map accepted data into persistence entities. Application code owns stable IDs, timestamps and accepted revision pointers; AI may echo supplied IDs or response-local correlation keys. Prisma describes stored entities; shared API Zod schemas describe serialized frontend payloads and supply inferred TypeScript types. Neither raw Prisma models nor raw AI responses should serve as the whole frontend contract. Reuse schema fragments where meanings align, but retain explicit mappings between different responsibilities. Structured validation cannot establish linguistic truth.

## Next discussion and revisit

Confirm relational PostgreSQL direction, then agree entry/form/lemma/sense identity, category completion and revision semantics. Decide concrete queries and grammar structure before selecting every table or generating AI schemas. Define excerpt-selection references and browser cache policy separately. Recheck Prisma release/support/runtime compatibility at installation. Revisit database choice if the product becomes independent documents with minimal relationships, or measured workloads reveal different requirements. No migration or prompt change is proposed in this research step.

## Concrete song draft follow-up — 2026-12-02

Rechecked [Prisma v7 explicit many-to-many relations](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/relations/many-to-many-relations) for artist-credit metadata and selected word/sense associations. The [song schema draft](../knowledge-base/song-schema.md) applies that pattern with compound identities and source-free aggregate grammar data. Checked the locally installed Zod 3.24.2 declarations and executed focused draft checks; the v3 documentation URL returned no readable browser text. These checks do not select/install Prisma or validate its draft against a live database. Earlier release/support observations above were not rechecked in this follow-up.

## Combined schema validation follow-up — 2026-12-02

The [concrete data schema](../knowledge-base/concrete-data-schema.md) completes the current dictionary/song draft, retaining PostgreSQL relational identities and tightly validated grammar JSON. Expressions and revision-history optimization from the original research remain deferred under D10/D18. Prisma CLI 7.10.1, obtained through a temporary npm-exec cache, validated the combined schema on Node 20.19.0 without database access or project dependency changes. Implicit many-to-many evidence relations required single-field primary IDs; composite business uniqueness is retained separately. The CLI installation emitted a transitive engine warning; runtime dependency selection remains open. The linked schema note records primary documentation and the exact check limits. This does not constitute a deployed database or a production migration.

## Runtime integration sources — checked 2026-12-05

Prisma 7.10.1 is pinned. Official [PostgreSQL adapter documentation](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/postgresql) and [configuration reference](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference) informed the generated client, adapter and CLI connection setup. The existing PostgreSQL target was retained; no cloud database was created. [Task](../tasks/local-dictionary-persistence.md) records executable evidence rather than treating documentation as proof of implementation.
