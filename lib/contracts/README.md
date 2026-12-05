# Backend contracts

Canonical Zod validation schemas and TypeScript types, organized by domain. Each named record, enum or feature has its own file. Types are inferred beside their schema; generic schema constructors, shared shapes, validators and response projections have separate files.

| Folder | Contents | Start here |
| --- | --- | --- |
| [api/](api/README.md) | Read-only HTTP routes, validation, pagination and UI response contracts | [routes.ts](api/routes.ts) |
| [providers/](providers/README.md) | Raw contracts and upstream references for Apertium, UniMorph, LRCLIB, Kaikki, ELELex and Anthropic | [Provider file index](providers/README.md) |
| [shared/](shared/README.md) | Shared primitives, state enums and lexical keys | [assessment.ts](shared/assessment.ts) |
| [grammar/](grammar/README.md) | Parts of speech and coherent grammatical analyses | [grammar.ts](grammar/grammar.ts) |
| [dictionary/](dictionary/README.md) | Accepted dictionary writes, meanings, evidence and public responses | [write.ts](dictionary/write.ts) |
| [morphology/](morphology/README.md) | Apertium/UniMorph analyses, paradigms and conservative candidate imports | [report.ts](morphology/report.ts) |
| [vocabulary/](vocabulary/README.md) | Spanish frequency evidence and separate future AI-estimate contracts | [report.ts](vocabulary/report.ts) |
| [song/](song/README.md) | Song metadata, word selection and grammar aggregates | [song-input.ts](song/song-input.ts) |
| [activity/](activity/README.md) | Transient sentences, word availability, AI analysis results and lesson responses | [analysis-result.ts](activity/analysis-result.ts) |
| [preparation/](preparation/README.md) | Catalogue/lesson requests, policies and request/result validation | [lesson-preparation-request.ts](preparation/lesson-preparation-request.ts) |
| [topics/](topics/README.md) | Versioned grammar-topic catalogue and identifiers | [grammar-topic-catalogue.ts](topics/grammar-topic-catalogue.ts) |
| [source/](source/README.md) | Transient lyric input, ranges and explicit display-only annotations | [input.ts](source/input.ts) |
| [ai/](ai/README.md) | Content-free Claude request, usage and ledger contracts | [usage-event.ts](ai/usage-event.ts) |

## Common examples

- [Verb](grammar/verb.ts), [noun](grammar/noun.ts), [adverb](grammar/adverb.ts) and [pronoun](grammar/pronoun.ts).
- [Tense](grammar/features/tense.ts), [mood](grammar/features/mood.ts), [person](grammar/features/person.ts), [number](grammar/features/number.ts) and [gender](grammar/features/gender.ts).
- [Dictionary identity](dictionary/entry-identity.ts), [sense](dictionary/sense.ts), [written form](dictionary/written-form.ts) and [analysis](dictionary/form-analysis.ts).
- [Kaikki raw entry](providers/kaikki/raw/entry.ts) → [selected lexical evidence](providers/kaikki/entry.ts). Evidence is separate from an accepted dictionary write.
- [Lesson result](activity/lesson-preparation-result.ts), [word](activity/word.ts) and [sentence](activity/sentence.ts).

## How to use

Import the specific schema and its inferred type from the same module:

```ts
import { senseSchema, type Sense } from './dictionary/sense';

const sense: Sense = senseSchema.parse(input);
```

Use the composed [grammarSchema](grammar/grammar.ts) at trust boundaries: it also enforces cross-field verb rules. Individual POS objects are building blocks. KNOWN / UNKNOWN / NOT_APPLICABLE remain distinct [feature states](grammar/feature.ts).

Folder `index.ts` files only re-export definitions. Internal modules import leaf files to keep dependencies explicit. Provider schemas intentionally strip unsupported raw fields; accepted records retain their existing strict validation. Schemas do not establish linguistic truth or authorize persistence.

## Prisma and runtime boundaries

The [Prisma design](../../docs/design/song-model/schema.prisma) describes future database records. It has no generated Prisma client or deployed migration. Zod types describe validated application data, including transient source, provider and lesson payloads that must never be persisted. Runtime types and validation live only in this directory; the old design TypeScript re-exports have been removed.

Verified 2026-12-04: split from the eight former contract modules and embedded provider/pipeline/accounting schemas without changing validation behavior. See [task evidence](../../.ai/tasks/split-contract-schemas.md).

## Translation storage — 2026-12-05

[Translation contracts](translation/README.md) separate user API/browser-cache payloads from admin-only lyric revisions and append-only run records. Only the explicit admin projection permits source persistence. Cache duration and actual database/browser adapters remain pending.
