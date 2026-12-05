## Runtime persistence — verified 2026-12-05

The canonical [Prisma schema](../../prisma/schema.prisma) now runs in isolated local PostgreSQL; the former design schema path is a symlink. Generated client/types live under ignored `lib/generated/prisma/`. [Database setup and acceptance boundaries](../../lib/database/README.md) and [strict import contracts](../../lib/contracts/persistence/README.md) supersede earlier no-writer/no-client statements below. Full product/song APIs remain unimplemented.

Canonical entries, grouped source glosses, written forms and mapped analyses are stored separately. Entry/sense decision states prevent AI-only proposals from entering accepted dictionary lookup. Contextual recovery proposals retain a digest rather than sentence text. Repeated imports preserve identities and acceptance decisions. [Implementation task](../tasks/local-dictionary-persistence.md).

# Concrete dictionary and song schema

**Runtime foundation — 2026-12-02:** canonical TypeScript/Zod contracts now live in [`lib/contracts`](../../lib/contracts) and are used by the [non-AI song coordinator](../../lib/pipelines/song/README.md). Prisma persistence remains future work; non-AI morphology provider integration is now implemented as described below.

**Earlier draft alignment, 2026-12-02:** [D39–D44](product-intent.md) are represented in the isolated schema/contracts and atlas. Topic availability, word minima and whole-lesson preparation are independent. See [alignment evidence](../tasks/backend-contract-alignment.md). No runtime integration, migration, provider execution or frontend design is included.

Initial design completed to draft-contract scope on 2026-12-02. This implements the workshop decisions **as reviewable design artifacts**, not application behavior. The relational target is PostgreSQL with Prisma; grammar values use strictly validated JSON. Nothing here changes prompts, provider calls, configuration, existing data or migrations.

Current formal charts: [database design atlas](../../docs/design/database/README.md). It covers every named model and the read/write interaction flows. D37 keeps uncertain canonical identity/POS temporary; it does not add provisional entries.

## Morphology runtime boundary — verified 2026-12-04

[Strict tool/report schemas](../../lib/contracts/morphology/README.md) supply inferred runtime types. [Candidate projection](../../lib/linguistics/candidates.ts) selects only lexical identity/spelling, canonical grammar and programmatic provenance; raw evidence, song occurrences and unsupported configurations cannot pass this import boundary. Candidate coverage remains partial and does not satisfy dictionary meaning readiness. These candidates are transient until automatic identity/acceptance reconciliation and a validated dictionary writer exist; no mandatory manual gate was added.

The existing Prisma models already represent the retained lexical fields. Prisma CLI 7.10.1 validates the design; no models, migrations or client were generated into the runtime, and no database was connected. `FormAnalysis.grammar` continues to require `grammarSchema`; Prisma JSON alone cannot validate those nested linguistic fields. [Task and evidence](../tasks/morphology-contract-boundaries.md).

## Contract organization — verified 2026-12-04

The [contract file index](../../lib/contracts/README.md) lists focused schemas by domain, including each POS/feature, dictionary record, provider wire format, source request, lesson result and Claude accounting record. Types stay beside their schemas using Zod inference. Validation/projection helpers are separate. Eight monolithic modules were removed and consumers now import leaf modules. Payloads, acceptance rules and storage boundaries are unchanged. [Verification](../tasks/split-contract-schemas.md).

## Provider contracts — verified 2026-12-04

[All five provider contracts](../../lib/contracts/providers/README.md) now share one parent directory, raw schemas/inferred types and `upstream.json` provenance. Apertium and UniMorph validate raw tuples before mapping, retaining coverage/integrity checks. Kaikki/LRCLIB contracts moved into those folders. Anthropic reuses official SDK types and validates only consumed response/accounting fields; task-specific AI output validation remains separate. These are application-owned projections, not a claim that every provider publishes OpenAPI. [Sources](../research/provider-contract-sources.md), [implementation/checks](../tasks/provider-contracts.md).

## Artifacts and ownership

| Artifact | Responsibility |
| --- | --- |
| [Prisma schema](../../docs/design/song-model/schema.prisma) | Combined dictionary/song tables, foreign keys, uniqueness, enums and deletion restrictions. The former dictionary placeholders are replaced. |
| [Shared domain](../../lib/contracts/grammar/README.md) | Closed enums, coherent POS-specific grammatical analyses, feature states, accent-preserving keys and selection precedence. |
| [Dictionary contracts](../../lib/contracts/dictionary/README.md) | Strict source-free write snapshots, lexical-enrichment proposals and explicit student dictionary projection. |
| [Song contracts](../../lib/contracts/song/README.md) | Song metadata, separate automatic/owner operations, per-topic grammar results and student vocabulary/grammar projections. |
| [Activity contracts](../../lib/contracts/activity/README.md) | Original input, contextual results, translations, insights, independent word bindings/availability and explicit lesson outcomes; **memory only**. |
| [Preparation contracts](../../lib/contracts/preparation/README.md) | Separate source-free catalogue and selected-song requests, explicit grammar-filter matching and request/result correlation. |
| [Topic catalogue](../../lib/contracts/topics/README.md) | The 69 accepted tracking predicates in twelve families. Schema support does not implement recognition. |

The canonical runtime contracts are under `lib/contracts`; the old design TypeScript re-exports were removed. Prisma remains in `docs/design/song-model` and covers both domains. UUID identities, normalized keys, source records, completion timestamps and acceptance decisions belong to application adapters, not unconstrained AI output. Frontend types are inferred from response schemas, not generated Prisma records.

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

## Availability and preparation contracts

`grammar-aggregate-v2` replaces profile-wide readiness with `SongGrammarTopicResult.state` and nullable `occurrenceCount`. The profile retains a shared denominator and analysis versions. Every configured topic has a status; READY alone carries an exact count. Missing, partial, unsupported and failed analyses cannot become fabricated zeros. Publishing source/segmentation failure must not overwrite accepted data with a fake completed snapshot. Updates remain atomic to avoid mixing different counting scopes.

Dictionary snapshot morphology is now nullable, matching Prisma. Analyses require a matching revision when present; MORPHOLOGY cannot claim COMPLETE without complete source coverage. `toDictionaryMinimum` projects accepted English meanings and known POS even when optional stages are pending/failed. Accepted meanings may exist before an exhaustive meanings stage is complete. No guessed identity or raw proposal is accepted by this projection. Full dictionary enrichment and collection of supported forms remain goals, not the learner-availability gate.

`activity-v2` adds exact occurrence spans and independent word availability. The application supplies `wordResolutionSchema` bindings after verifying lexical evidence; provider contextual alternatives cannot directly grant availability. SUPPORTED bindings carry accepted entry IDs; other states carry none. The mapper checks exact occurrence coverage, dictionary identity uniqueness and references, then derives available minima. Contextual sense selection and detailed grammar are not required. A word without a minimum remains visible with `available: false`, without internal failure details. All required translated sentences still need exact coverage; a completed insight analysis may yield null insight. POS-only lexical proposals allow null detailed grammar but remain proposals until reconciled.

Catalogue preparation requests identify a song; results either contain a versioned status snapshot or a source/counting-scope failure. Grammar discovery uses positive READY results and explicit ALL/ANY combinations. This backend capability does not select a frontend filter layout or ranking rule. Lesson preparation requests identify the selected song and optional focus, without source text. READY results must match the request/song and declared matched topics must satisfy that focus; failures use safe codes including no suitable excerpt. Declared matches need independent recognition evidence; schema validation cannot prove the excerpt contains a construction. Selection limits, automatic scheduling and UI fallback remain deferred.

Request metadata can be queued without lyrics. Activity requests/results, word bindings, excerpts, provider prompts and sentence translations remain transient. Runtime adapters must redact validation errors and verify ownership/evidence before invoking these mappers. Optional payload errors must be rejected/isolated before acceptance, not stored as successful enrichment.

## Enforcement and integration contract

| Rule | Design enforcement now | Required runtime implementation |
| --- | --- | --- |
| Identity, uniqueness, sense ownership, restrictive deletion | Prisma unique/FK declarations, composite ownership references | Create/review migrations; handle uniqueness conflicts without replacing another identity. |
| Nonblank metadata, language, enums, coherent grammar, counts | Strict Zod validation; targeted checks | Use these validators on every writer; add row-level SQL CHECKs for nonnegative counts/orders, supported language, exactly one variant target and nonblank text in the eventual migration. |
| All supported forms and truthful coverage | Snapshot counts/status and provenance schema | Verify provider completeness, canonicalize all results and deduplicate, then publish snapshot atomically; schema validity does not prove coverage. |
| Related evidence/regions/analyses | IDs and local ownership checks | Verify referenced records exist, language/POS agree, region codes are allowlisted, evidence is appropriate; hash and deduplicate analyses. |
| At least one artist/translation, exact stage/topic set | Input/snapshot validators | Transactional writers must preserve minimums and validate the resulting snapshot after partial updates. Never expose a partially written profile. |
| Initial readiness | Dictionary minima, independent word bindings and versioned activity response | Establish accepted occurrence-to-entry evidence. Required English meanings + POS allow availability even when optional stages fail; keep lesson-wide translation/insight failures separate. |
| Song grammar | All 69 statuses; READY count versus null for other states; version/denominator bounds | Verify full scope for each READY topic; publish a coherent snapshot atomically. Add SQL checks for state/count nullability, nonnegative counts and schema version. |
| Manual selection durability | Separate operation schemas, precedence mapper | Restrict each writer's update fields and retain override rows. Authorize owner operations. |
| No source retention | No source-bearing persistent fields; explicit projections | Redact validation errors/provider logs, prevent automatic payload serialization, exclude temporary data from queues/backups and browser persistence. |

Normal dictionary reads use stored grammar/forms and accepted relations; they do not require a third-party lookup. No approval gate is added for routine machine-supported facts. Acceptance policy and linguistic checks remain separate from Zod shape validation.

The schema is ready as the implementation design baseline, **not as an applied or production-ready migration**. Remaining implementation choices are provider/model, tool coverage and licensing, passage segmentation, detector accuracy, adapter reconciliation, configured Prisma runtime/connection and database CHECK/transaction enforcement. Deferred expressions, owner feedback/refresh/revision-history optimization stay deferred. D39–D44 alignment is complete at draft-contract level; remaining product choices are recorded in [core product intent](product-intent.md).

## Verification

2026-12-02: focused strict TypeScript compilation passed on Node 20.19.0 using installed Zod 3.24.2. Forty-two inline checks passed for feature coherence, accent identity, dictionary ownership/coverage, source-field rejection, accepted-only variants, owner precedence, song rates/hidden unresolved grammar, request/occurrence coverage, and all 17 persistent Prisma/Zod enum snapshots. Six additional checks passed after supporting spelling variants of productive formations: exclusive target choice, target acceptance and both response projections. No test files/frameworks were added.

Prisma 7.10.1 formatting and validation passed using a temporary npm-exec cache; no project dependency or lockfile changed. Initial validation caught implicit evidence relations to models with only composite primary keys. Adding internal UUID primary keys while retaining composite unique constraints resolved it. Installation emitted a transitive `@prisma/streams-local` Node >=22 engine warning; CLI validation itself ran successfully on pinned Node 20.19.0. Integration must pin/recheck the actual runtime package set rather than assume this validation selected it.

No database was contacted, generated client created, migration applied, AI invoked or application dataset read/written. The existing application suite was not rerun for isolated design files; the README's known failures remain a historical baseline. Prisma validates schema structure, not SQL CHECK enforcement, retention, provider accuracy or full-song recognition.

Primary references checked 2026-12-02: [Prisma validation](https://www.prisma.io/docs/cli/v7/validate), [Prisma configuration](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference), [Prisma schema reference](https://www.prisma.io/docs/orm/v7/reference/prisma-schema-reference) and [system requirements](https://www.prisma.io/docs/orm/v7/reference/system-requirements). Local execution establishes the draft's validation result. Related [workshop task](../tasks/database-model-design.md) records publication separately from integration.

## Translation retention split — 2026-12-05

[Translation contracts](../../lib/contracts/translation/README.md) and [boundary helpers](../../lib/translation/boundaries.ts) implement separate user/browser-cache and admin/history shapes. Prisma adds AdminLyricRevision and AdminTranslationRun; these are an explicit exception to prior blanket memory-only statements. Validated projections allowlist the retained fields. No generated client, migration, authentication middleware or DB writer exists yet.
