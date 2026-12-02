# Concrete dictionary and song schema

Design completed to draft-contract scope on 2026-12-02. This implements the workshop decisions **as reviewable design artifacts**, not application behavior. The relational target is PostgreSQL with Prisma; grammar values use strictly validated JSON. Nothing here changes prompts, provider calls, configuration, existing data or migrations.

Current formal charts: [database design atlas](../../docs/design/database/README.md). It covers every named model and the read/write interaction flows. D37 keeps uncertain canonical identity/POS temporary; it does not add provisional entries.

## Artifacts and ownership

| Artifact | Responsibility |
| --- | --- |
| [Prisma schema](../../docs/design/song-model/schema.prisma) | Combined dictionary/song tables, foreign keys, uniqueness, enums and deletion restrictions. The former dictionary placeholders are replaced. |
| [Shared domain](../../docs/design/song-model/domain.ts) | Closed enums, coherent POS-specific grammatical analyses, feature states, accent-preserving keys and selection precedence. |
| [Dictionary contracts](../../docs/design/song-model/dictionary-contracts.ts) | Strict source-free write snapshots, lexical-enrichment proposals and explicit student dictionary projection. |
| [Song contracts](../../docs/design/song-model/contracts.ts) | Song metadata, separate automatic/owner operations, complete grammar aggregates and student vocabulary/grammar projections. |
| [Activity contracts](../../docs/design/song-model/activity-contracts.ts) | Original sentence/occurrence input, contextual results, literal/natural translations and learning insights; **memory only**. |
| [Topic catalogue](../../docs/design/song-model/topic-catalogue.ts) | The 69 accepted tracking predicates in twelve families. Schema support does not implement recognition. |

These files remain under the original `song-model` design folder to preserve existing links; the Prisma schema now covers both domains. They are not imported by `lib/`. UUID identities, normalized keys, source records, completion timestamps and acceptance decisions belong to application adapters, not unconstrained AI output. Frontend types are inferred from response schemas, not generated Prisma records.

## Persistent dictionary structure

```mermaid
erDiagram
    DictionaryEntry ||--o{ Sense : means
    Sense ||--|{ SenseTranslation : translates
    Sense ||--o{ SenseUsage : used_in
    Sense ||--o{ EnglishComparison : compares
    DictionaryEntry ||--o| MorphologyRevision : current_coverage
    MorphologyRevision ||--o{ FormAnalysis : contains
    DictionaryEntry ||--o{ FormAnalysis : interprets
    WrittenForm ||--o{ FormAnalysis : supports
    WrittenForm ||--o{ SpellingVariant : spelling_of
    FormAnalysis |o--o{ SpellingVariant : analysis_target
    FormationAnalysis |o--o{ SpellingVariant : formation_target
    WrittenForm ||--o{ FormationAnalysis : formed_from
    DictionaryEntry ||--o{ FormationAnalysis : base
```

Minimum cardinalities describe validated records. SQL foreign keys alone cannot require child rows. Explicit `VariantSense` and `FormationSense` joins restrict reuse to supported meanings; an empty list means no applicable meanings established, never all meanings. `SourceEvidence` connects to each independent claim through many-to-many relations. `Region` links coherent sense-usage claims and morphology varieties. The saved [song diagram](song-schema.md#structure) completes the relationship view.

| Model | Concrete fields beyond relationship collections | Identity and purpose |
| --- | --- | --- |
| DictionaryEntry | `id`, `language`, `lemma`, `lemmaKey`, `partOfSpeech`, `homographIndex`, timestamps | Unique language + lemma key + POS + homograph index. `es` only for this iteration. Application assigns a distinct index only for established homographs, not every new sense. |
| Sense | `id`, `entryId`, `displayOrder`, `lexicalProperties` | Meaning belongs to one entry. Composite uniqueness `(entryId,id)` supports ownership-safe links. Verb class is sense-specific. |
| SenseTranslation | `id`, `senseId`, `language`, `text`, `translationKey`, `displayOrder` | Ordered English equivalents; at least one per accepted sense. No definitions/examples or sentence translation fields. |
| WrittenForm | `id`, `language`, `spelling`, `spellingKey` | One accent-sensitive spelling per language; shared across all matching entries/analyses. Can hold independently generated compound paradigm forms. |
| FormAnalysis | `id`, `entryId`, `formId`, `revisionId`, `analysisKey`, `grammar` | One coherent feature combination. Multiple analyses for the same spelling/entry are legitimate. Variety links preserve regional support. |
| MorphologyRevision | `id`, `entryId`, `coverage`, `importedAnalysisCount`, `schemaVersion`, `importedAt` | One current source/coverage snapshot per entry, not a revision-history workflow. `COMPLETE_FOR_SOURCE` means all supported analyses from the recorded source/version, not every form in Spanish. |
| SourceEvidence | `id`, `kind`, `sourceName`, nullable `sourceVersion`, `adapterVersion`, `retrievedAt`, nullable `recordKey` | Provenance for independent lexical claims. No prompts, context, request IDs, raw responses or source URLs. Null version honestly means unknown, not current/latest. |
| EntryEnrichment | `id`, `entryId`, `stage`, `state`, nullable `completedAt` | Exactly one current status per morphology, meanings, usage and English-comparison stage. Evidence distinguishes completed analysis from unchecked defaults. |
| SenseUsage | `id`, `senseId`, `geographicScope`, `registers`, `slang` | A coherent geographic/register claim; zero or more region links. Unknown geography differs from general usage. Slang is YES/NO/UNKNOWN. |
| Region | `id`, `code`, `name`, `kind` | Reusable COUNTRY or AREA record; no inferred geographic hierarchy or assumption that a broad label applies uniformly to every country. |
| EnglishComparison | `id`, `senseId`, `englishWord`, `englishWordKey`, `cognate`, `falseFriend` | Assess the two relationships independently for an explicit English counterpart. A comparison is not automatically a valid translation. |
| SpellingVariant | `id`, `formId`, `entryId`, nullable `targetAnalysisId`, nullable `targetFormationId`, `kind`, `state` | Exactly one target: an analysis or productive formation. Map a spelling to an exact interpretation, preserving ambiguous homographs. Only ACCEPTED variants enter ordinary lookup. |
| VariantSense | `variantId`, `entryId`, `senseId` | Optional supported meanings of that target entry; composite foreign keys prevent foreign meanings. |
| FormationAnalysis | `id`, `formId`, `entryId`, `kind`, `state`, `grammar`, `analysisKey` | Productive DIMINUTIVE interpretation referring to its base entry. A lexicalized or POS-changing derivative gets a separate entry. |
| FormationSense | `formationId`, `entryId`, `senseId` | Explicit meaning applicability; no automatic inheritance of all senses or regions. |
| EntryRelation | `id`, `sourceEntryId`, `targetEntryId`, `kind`, `state` | Evidence-backed DERIVATION, PRONOMINAL_VARIANT or PARTICIPLE_ADJECTIVE relation. No self-links; accepted relation does not merge identities. |

No expression table, occurrence table, learner-progress table, refresh schedule or revision-history service is introduced. Evidence records describe lexical facts, not where a lyric token appeared. Accepted word-to-song links contain no text, positions, timestamps or reconstruction order.

## Keys and grammatical alternatives

`lexicalKey` applies trim, Unicode NFC and Spanish lowercase, preserving accents, punctuation and internal spelling. `se` and `sé` remain different; composed and decomposed versions of the same accent converge. Accent-folded search can suggest a different record but cannot merge it. Original casing and the targeted occurrence remain in temporary analysis input. Do not strip pronominal `se` from canonical identity.

`analysisKey` is an application-generated SHA-256 of a deterministically serialized grammar object plus sorted unique variety IDs. Formation keys use the grammar object alone. Specify stable key ordering in the adapter and compare the underlying values before reusing an existing hash. These hashes contain independent dictionary features, never lyrics or lyric fingerprints. Database unique constraints prevent duplicate analyses after key generation.

Each feature is `{state: KNOWN, value: ...}`, `{state: UNKNOWN}` or `{state: NOT_APPLICABLE}`. POS uses a closed enum. A participle is `partOfSpeech=VERB, verbForm=PARTICIPLE`, with finite mood/tense/person not applicable; an adjective analysis is a separate `ADJECTIVE` entry/analysis. A finite form holds one mood, tense and person combination. Unknown labels are rejected instead of stored as free text.

`apretado` can therefore link to the participle of `apretar` and independently to adjective `apretado`. `he` and `pensado` remain distinct written forms linked to `haber` and `pensar`; their sentence-specific auxiliary relationship stays temporary. Do not invent adjective alternatives for `pensado` without evidence. A hypothetical `saoko` alias remains CANDIDATE until supported; structural validity is not lexical truth. A productive `apretadito` formation can target base adjective `apretado`, while a supported `apretaito` spelling variant targets that exact formation. Thus sound loss and diminutive formation remain distinct without inventing a separate lexical entry. Variant targets are exclusive; add a database XOR CHECK for the two nullable target IDs during migration. An accepted variant cannot target a still-candidate formation.

## Existing enrichment coverage

| Existing responsibility | Concrete destination |
| --- | --- |
| Noun gender, number, proper noun | NOUN analysis; diminutive morphology is a FormationAnalysis rather than an arbitrary boolean on every base meaning. |
| Verb mood/tense/person/number, voice and regularity | VERB analysis with a single coherent combination. `isRegular` derives from known regularity, not a second contradictory flag. |
| Infinitive, gerund, participle | Canonical verb lemma plus locally stored analyses with the corresponding verbForm; do not duplicate full paradigms into scalar entry fields. |
| Verb class | `Sense.lexicalProperties.verbClass`; a word may have distinct transitive/intransitive senses. |
| Reflexivity/reciprocity | Temporary occurrence interpretation, accepted pronominal lexical identity where appropriate, and contextual song topics. Never classify every `se` as reflexive. |
| Adjective gender/number/participle origin | ADJECTIVE analysis plus an evidence-backed entry relation when supported. |
| Adverb type/mente; article/determiner/numeral type | Corresponding strict POS branch in grammarSchema. |
| Pronoun type, person, gender, number, case | PRONOUN analysis; contextual roles stay temporary. |
| Conjunction type/function, preposition type/contractions, interjection emotion/type | Corresponding strict POS branches. Phrase-like labels do not authorize expression acquisition this iteration. |
| Meanings and English translation alternatives | Sense + ordered SenseTranslation; no definitions/examples. |
| Slang, regional/register usage | SenseUsage with explicit assessments and scope. |
| Cognates and false friends | Sense-specific EnglishComparison; empty comparisons after completed analysis means no supported pair found, not that every English word was assessed NO. |
| Literal/natural sentence translations and learning insights/difficulty | Activity contracts only; a completed insight analysis may yield null insight. |

No runtime stage is removed by this mapping. Provider adapters still need evidence that each responsibility is satisfied before retiring the existing separate grammar call.

## Song selection with owner adjustments

Both SongWord and SongWordSense retain `automaticSelected` and `ownerOverride` (INHERIT, INCLUDE, EXCLUDE). Effective selection is INCLUDE, or INHERIT with automaticSelected=true. EXCLUDE always wins over automatic selection. A hidden parent word hides all its meaning links, including manually included meanings. Adding a meaning through the owner UI must also explicitly include its parent word in the same transaction.

Automatic writes replace only automatic flags for the processed song and supported meaning links; they must not update ownerOverride. Keep rows carrying an owner override even when automatic selection drops them. Owner adjustments update only the selected override. INHERIT explicitly relinquishes an adjustment. This preserves removals without introducing refresh scheduling or a mandatory review gate. Selection ranking and the editing UI remain implementation work.

The student song response contains only selected words and supported selected sense IDs. All dictionary meanings remain available through dictionary lookup. Word-only links are valid when no particular meaning is established.

## Contract flow and retention

```mermaid
flowchart LR
    C["Original sentence and target occurrence<br/>memory only"] --> T["Tools and contextual AI when needed"]
    T --> A["Activity result<br/>translations and insights in memory"]
    T --> P["Independent lexical proposals"]
    P --> V["Reconcile identity and evidence<br/>validate source-free write"]
    V --> D["PostgreSQL dictionary and song aggregates"]
    D --> R["Explicit student response mapping"]
    A --> U["Temporary activity display"]
    R --> U
```

The activity input carries request, sentence and occurrence IDs, original text, exact UTF-16 offsets and candidate analysis IDs. The application checks that each surface matches its original span. Provider results must cover every requested sentence and occurrence exactly once; foreign IDs, duplicates and unoffered analysis choices fail validation. New lexical proposals carry an occurrence reference but are not durable records. Reconciliation creates independent dictionary facts and removes all occurrence context before persistence.

`wordEnrichmentResultSchema` defines a separate provider-independent meanings/usage/comparison output. Bind its requestId and entryId to the exact pending request, resolve region codes and sense identities, attach source evidence, then validate the complete dictionary write. Never forward a provider object directly to Prisma. This specification does not dictate one call per schema or add an AI step: exact batching/provider JSON-schema adapters remain later implementation.

The student activity mapper preserves original sentence order and exposes translations/optional insights without internal proposals, candidates or grammatical-group objects. All activity payloads and sentence-derived insights are memory-only, including errors, traces, caches, queues and backups. Strict schemas reject unknown fields but cannot detect lyrics placed inside an allowed string: trusted field construction and redacted error handling are still required. The existing narrow owner-selected source-excerpt browser-cache exception remains separate; it does not authorize durable translations.

## Enforcement and integration contract

| Rule | Design enforcement now | Required runtime implementation |
| --- | --- | --- |
| Identity, uniqueness, sense ownership, restrictive deletion | Prisma unique/FK declarations, composite ownership references | Create/review migrations; handle uniqueness conflicts without replacing another identity. |
| Nonblank metadata, language, enums, coherent grammar, counts | Strict Zod validation; targeted checks | Use these validators on every writer; add row-level SQL CHECKs for nonnegative counts/orders, supported language, exactly one variant target and nonblank text in the eventual migration. |
| All supported forms and truthful coverage | Snapshot counts/status and provenance schema | Verify provider completeness, canonicalize all results and deduplicate, then publish snapshot atomically; schema validity does not prove coverage. |
| Related evidence/regions/analyses | IDs and local ownership checks | Verify referenced records exist, language/POS agree, region codes are allowlisted, evidence is appropriate; hash and deduplicate analyses. |
| At least one artist/translation, exact stage/topic set | Input/snapshot validators | Transactional writers must preserve minimums and validate the resulting snapshot after partial updates. Never expose a partially written profile. |
| Initial readiness | Explicit COMPLETE/PENDING/UNRESOLVED/UNSUPPORTED/FAILED states | Require completed meanings/usage/comparisons, translations and insight analysis. Apply D23 only to completed unresolved grammar; provider failure stays a preparation failure subject to bounded retries. |
| Song grammar | All 69 topics including zero, exact topic version, count bounds; unresolved profile maps to null | Verify full-song coverage and recognition; perform repeated-passage segmentation temporarily and publish counts atomically. |
| Manual selection durability | Separate operation schemas, precedence mapper | Restrict each writer's update fields and retain override rows. Authorize owner operations. |
| No source retention | No source-bearing persistent fields; explicit projections | Redact validation errors/provider logs, prevent automatic payload serialization, exclude temporary data from queues/backups and browser persistence. |

Normal dictionary reads use stored grammar/forms and accepted relations; they do not require a third-party lookup. No approval gate is added for routine machine-supported facts. Acceptance policy and linguistic checks remain separate from Zod shape validation.

The schema is ready as the implementation design baseline, **not as an applied or production-ready migration**. Remaining implementation choices are provider/model, tool coverage and licensing, passage segmentation, detector accuracy, adapter reconciliation, configured Prisma runtime/connection and database CHECK/transaction enforcement. Deferred expressions, owner feedback/refresh/revision-history optimization stay deferred. No further song-product decision is pending in this workshop.

## Verification

2026-12-02: focused strict TypeScript compilation passed on Node 20.19.0 using installed Zod 3.24.2. Forty-two inline checks passed for feature coherence, accent identity, dictionary ownership/coverage, source-field rejection, accepted-only variants, owner precedence, song rates/hidden unresolved grammar, request/occurrence coverage, and all 17 persistent Prisma/Zod enum snapshots. Six additional checks passed after supporting spelling variants of productive formations: exclusive target choice, target acceptance and both response projections. No test files/frameworks were added.

Prisma 7.10.1 formatting and validation passed using a temporary npm-exec cache; no project dependency or lockfile changed. Initial validation caught implicit evidence relations to models with only composite primary keys. Adding internal UUID primary keys while retaining composite unique constraints resolved it. Installation emitted a transitive `@prisma/streams-local` Node >=22 engine warning; CLI validation itself ran successfully on pinned Node 20.19.0. Integration must pin/recheck the actual runtime package set rather than assume this validation selected it.

No database was contacted, generated client created, migration applied, AI invoked or application dataset read/written. The existing application suite was not rerun for isolated design files; the README's known failures remain a historical baseline. Prisma validates schema structure, not SQL CHECK enforcement, retention, provider accuracy or full-song recognition.

Primary references checked 2026-12-02: [Prisma validation](https://www.prisma.io/docs/cli/v7/validate), [Prisma configuration](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference), [Prisma schema reference](https://www.prisma.io/docs/orm/v7/reference/prisma-schema-reference) and [system requirements](https://www.prisma.io/docs/orm/v7/reference/system-requirements). Local execution establishes the draft's validation result. Related [workshop task](../tasks/database-model-design.md) records publication separately from integration.
