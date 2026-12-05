# Database read contracts

Canonical route registry: [routes.ts](routes.ts). Every route declares its HTTP path, parameter/query schemas and response schema; the server validates both directions and generates OpenAPI from the same definitions. Types are inferred from Zod; Prisma stays on the server. [Typed browser client](../../api/client/read-client.ts).

| Contract | Purpose |
| --- | --- |
| [Pagination](pagination.ts), [search](search-text.ts), [errors](error.ts) | Bounded requests and stable response envelopes |
| [Songs](song.ts), [topics](topics.ts) | Catalogue, drafts, artist identities, grammar discovery and selected vocabulary |
| [Entry](entry.ts), [queries](dictionary-query.ts), [lexical details](lexical-details.ts) | Dictionary metadata and separately paginated meanings, forms, variants, formations, relations and provenance |
| [Review](admin-review.ts) | Admin counts, candidate senses and recovery proposals |
| [Saved translations](admin-translations.ts) | Revision/run summaries and existing strict admin snapshots |
| [Admin activity](admin-activity.ts) | Immutable source sentence pages, translations, notes, flags and exact token spans |

Dictionary contracts reuse Zod 3 domain schemas. Translation contracts reuse Zod 4 schemas. The small [route boundary](route.ts) supports both without copying domain types; JSON Schema conversion is version-aware. Native Zod cross-field validation remains authoritative where JSON Schema cannot express an invariant. [HTTP guide](../../api/README.md).

- [word-association.ts](word-association.ts): standard-form association, accepted target entry IDs and review state; embedded in admin activity word links. Original surface text and offsets remain authoritative.
