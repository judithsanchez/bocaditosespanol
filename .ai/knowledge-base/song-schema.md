# Concrete song schema draft

**Implementation follow-up — 2026-12-02:** TypeScript/Zod contracts are now canonical in `lib/contracts`; the [non-AI orchestrator](../../lib/pipelines/song/README.md) uses them for preparation, planning and validation. Prisma/database and AI/provider integration remain unimplemented. Earlier isolated-draft statements below describe the preceding checkpoint.

**Aligned design — 2026-12-02:** isolated Prisma/Zod drafts now implement D39–D44 at contract level: per-topic availability, minimum word readiness, isolated word failure and separate catalogue/lesson requests. See [contract alignment task](../tasks/backend-contract-alignment.md). No runtime integration or migration is implied.

Drafted 2026-12-02 for the [database workshop](../tasks/database-model-design.md). D26 accepts separate persistence/validation/frontend contracts; D27 adds title, artists, grammar frequencies and selected vocabulary associations. D28 accepts counting repeated passages once; D29 accepts both counts and a rate per 100 retained words; D30 accepts matching words while ignoring capitalization and extra whitespace. D31 accepts ordered artist credits without main/featured roles. Remaining field details are concrete draft defaults, not a deployed schema or fully finalized contract.

Artifacts: [Prisma draft](../../docs/design/song-model/schema.prisma) and [canonical Zod/TypeScript contracts](../../lib/contracts/contracts.ts), also available through the old design re-export. The new non-AI coordinator uses these contracts; no dependency installation, generated client, migration or provider call is included. The dictionary placeholders have now been replaced in the combined [concrete data schema](concrete-data-schema.md). No project dependency was added; the CLI was obtained in a temporary npm cache for validation.

## Structure

```mermaid
erDiagram
    Song ||--|{ SongArtist : credits
    Artist ||--o{ SongArtist : appears_in
    Song ||--o| SongGrammarProfile : has
    SongGrammarProfile ||--o{ SongGrammarTopicResult : summarizes
    Song ||--o{ SongWord : highlights
    DictionaryEntry ||--o{ SongWord : identifies
    SongWord ||--o{ SongWordSense : specifies
    Sense ||--o{ SongWordSense : identifies
```

The diagram describes valid catalogue records; the application must enforce at least one artist because a foreign key alone does not enforce that minimum.

## Song and artists

| Record | Fields | Proposed constraints and purpose |
| --- | --- | --- |
| Song | `id`, `youtubeVideoId`, `title`, `createdAt`, `updatedAt` | Application UUID; unique video ID; nonblank title. One row identifies the selected video/recording, not an abstract composition across covers/live versions. |
| Artist | `id`, `name` | Application UUID; nonblank display name. Names are not unique: equal names do not prove artist identity. |
| SongArtist | `songId`, `artistId`, `creditOrder` | One link per artist/song; nonnegative unique credit order within a song; at least one artist before catalogue publication. |

An explicit artist relationship supports collaborations and artist filtering without maintaining comma-separated names. The credit order is artist metadata, never a lyric position. The draft uses a stable internal song ID plus a unique YouTube ID so relationships do not depend on the external identifier; changing a recording must invalidate/recompute its analysis and associations rather than silently reuse them. Recording replacement workflow is not designed here.

Video IDs must be parsed/validated against the selected YouTube integration before catalogue publication; the current Zod draft checks a nonblank ID, not video existence, availability or lyric synchronization. Source matching remains independent of song title and artist display names. No additional lyric-source identifier is selected yet.

## Accepted artist credits

D31 accepted 2026-12-02: reusable artist records linked to songs in a chosen display order. The same artist identity can serve many songs, and a song can have several artists. Preserve a nonblank artist name without assuming that matching names identify the same artist. The current draft has an ordered credit list and no lead/featured role field.

An ordered list is sufficient for this iteration; no lead/featured role field is required. The existing Prisma/Zod draft already supports ordered multiple artists, so this decision needs no schema-code change. Application integration and artist identity/source validation remain future implementation work.

## Grammar aggregates

| Record | Fields | Meaning |
| --- | --- | --- |
| SongGrammarProfile | `songId`, `schemaVersion`, `countingPolicy` | One current counting-scope snapshot, version `grammar-aggregate-v2`. No row means no prepared scope; availability belongs to each topic. |
| Coverage | `fullSongWordCount`, `countedWordCount` | Full input size versus retained words after deduplication. Every READY topic covers this same full analysis/counting scope. No occurrence positions persist. |
| Provenance | `analyzerVersion`, `segmentationVersion`, `topicSetVersion`, `analyzedAt` | Identify the counting/recognition rules used. Version identifiers contain no source sentences or provider payloads. No run-history model is introduced. |
| SongGrammarTopicResult | `songId`, `topicCode`, `state`, nullable `occurrenceCount` | One status per configured topic. READY requires an exact count including zero; PENDING/UNRESOLVED/UNSUPPORTED/FAILED require null. |

D28: repeated passages count once. Proposed implementation counts occurrences within each distinct retained passage, rather than counting each grammatical topic only once for the whole song. Analyze the full song temporarily; deduplicate for aggregate counting, without suppressing contextual analysis of other occurrences. Passage boundaries remain open and D30 settles equality: do not silently equate this with deduplicating isolated words, or assume changed wording is the same passage. No passage text, hashes, positions or individual occurrences are stored in these tables.

Accepted frequency D29 (2026-12-02): keep the occurrence count and calculate `100 * occurrenceCount / countedWordCount`, presented as **occurrences per 100 words of non-repeated material**, not a percentage of all verb phrases. Persist the integer count and denominator; derive the rate for responses so they cannot drift. A zero denominator yields no rate. The existing draft mapper already follows this rule.

The draft topic enum now represents the twelve accepted families, with 69 specific predicates documented in the [tracking catalogue](song-grammar-topics.md). It is not an exhaustive grammar taxonomy or a universal difficulty ranking. Topic definitions must specify mood/tense/construction criteria and count a compound verb once. Combinations must match the same occurrence; one occurrence can match several topics, so topic totals need not sum to the denominator. No new frontend group object is required (D24).

Each atomic snapshot must contain exactly one status for every configured topic. READY describes a completely evaluated individual topic, not the entire profile. Other states cannot carry even a partial count. `toGrammarSummary` exposes only READY topics and returns null only when none exist (or no profile exists). Discovery matches positive READY counts; a genuine zero remains a valid summary but not a positive match. Shared denominator/version checks prevent structurally mixed snapshots; linguistic coverage and accuracy still require analyzer validation.

## Accepted equality of repeated passages

D30 accepted 2026-12-02: treat passages as repetitions only when their words match, allowing differences in capitalization and extra whitespace. Preserve accents, word changes and punctuation; do not use semantic similarity to merge passages. A passage with a changed pronoun or tense counts separately even if it belongs to a repeated chorus. Apply the same retained material to the numerator and denominator. This defines equality only; robust passage segmentation remains a technical design detail, and contextual analysis must still inspect each original occurrence under D13. Do not deduplicate arbitrary matching word sequences inside otherwise different passages.

## Accepted grammar families and tracking split

D33 accepts all twelve families in the [grammar tracking catalogue](song-grammar-topics.md); D32 continues to exclude commands. D34 accepts the 69-topic breakdown, including the requested reflexive-preterite combination. Counting units and recognition predicates are documented; linguistic validation remains open. The isolated Zod/Prisma draft now uses this catalogue; schema support does not establish detector accuracy, coverage or cost. No AI call or prompt change was introduced.

Every topic gets its own count and rate. Shared family labels organize the topics; do not sum overlapping child counts into a family total. Future/conditional conjecture, mood selection and other semantic uses require supported contextual interpretation rather than merely finding a matching verb form. Internal recognition units stay temporary and do not introduce the discarded group-output contract.

## Selected vocabulary

D35 accepted 2026-12-02: always link the canonical word; optionally link its supported contextual meaning. Do not guess a sense when uncertain. Learners can still explore all dictionary meanings. The existing SongWord/SongWordSense draft already supports this decision.

| Record | Fields | Purpose |
| --- | --- | --- |
| SongWord | `songId`, `entryId`, `automaticSelected`, `ownerOverride` | Unordered link to a selected canonical word, such as an accepted entry for `saoco`; not every token in the song. |
| SongWordSense | `songId`, `entryId`, `senseId`, `automaticSelected`, `ownerOverride` | Optional more precise meaning links. Composite references ensure each sense belongs to the associated entry. |

Separating optional sense links avoids duplicate nullable-target records and allows more than one relevant sense. Creating a sense link also requires the word link. References still need linguistic evidence; neither an ID nor a database foreign key proves the song uses that meaning. These associations carry no lyric sentence, token position, timestamp, occurrence order or reconstructed passage.

## Accepted vocabulary selection

D36 accepted 2026-12-02: select interesting vocabulary automatically and allow optional owner additions/removals. No mandatory owner approval delays activity readiness. Use supported word analysis, including useful slang/regional information, while keeping the list selected and unordered rather than a complete occurrence index. Reuse existing enrichment where suitable; this decision does not authorize an additional AI operation or promise free selection.

Manual adjustments must survive later automatic selection. The concrete schema now distinguishes automatic choices from explicit owner include/exclude preferences using `automaticSelected` and `ownerOverride` on both word and meaning links. It retains exclusions rather than deleting them; the [precedence and transaction rules](concrete-data-schema.md#song-selection-with-owner-adjustments) protect owner choices. Detailed editing UI and selection ranking remain implementation work, without reopening deferred refresh/revision optimization. The workshop choices were settled at that checkpoint; the subsequent D39–D44 contract alignment is now complete to the isolated design scope described above.

## Persistence and response boundaries

- Prisma draft: persistent catalogue, relationships and aggregates only. No lyric, sentence translation, raw AI response, prompt, arbitrary metadata JSON or contextual occurrence field. The combined dictionary schema stores independent word translations and strictly validated grammar JSON.
- Zod draft: separate strict catalogue input, artist input, word-association input, internal grammar aggregate and student response contracts. Unknown object fields are rejected. Strict shape alone cannot prevent someone putting source text into an allowed title/name string; future ingestion must populate fields from their intended metadata sources and exclude text from logs/errors as well.
- Response draft: ordered artist names, selected word references and only supported grammar topics (or null when none are ready). Internal statuses and failures are omitted. Activity contracts separately expose per-word availability and minimum dictionary meanings/POS; sentence material remains memory-only. No UI presentation is selected.
- The typed topic catalogue supplies the Zod topic codes and metadata; the Prisma enum is a snapshot checked for parity. Counting-policy/state enums also require parity. Before integration generate or otherwise synchronize the Prisma snapshot so it cannot drift. Inferred TypeScript response types come from Zod.

## Checks needed before integration

Prisma declares unique/FK constraints but does not capture every rule above: add nonnegative count/credit-order constraints, denominator bounds and state/count invariants at the database/application boundary. Ensure at least one artist, correct sense ownership, configured-topic coverage and atomic profile/count publication. Restrict dictionary/artist deletion when referenced. No migration or deletion is performed by this draft.

Remaining implementation choices: recognizer coverage and passage segmentation. Dictionary foreign-key shapes are now defined in the combined schema. All twelve topic families and the 69-topic split are accepted. D35 accepts word links with optional supported meanings; D36 accepts automatic selection with optional owner adjustments, completing the song-product choices for this workshop. Concrete fields are documented in the combined schema; detection remains unimplemented. Artist credit presentation is settled under D31; identity/source validation remains implementation work. Deployment configuration and Prisma version are unselected. This note covers the song slice; [concrete data schema](concrete-data-schema.md) completes the dictionary, operation contracts and frontend mappings.

## Evidence and verification

Checked 2026-12-02: [Prisma v7 explicit many-to-many relations](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/relations/many-to-many-relations) supports explicit join records when relationship metadata is needed. This informs artist credits and selected-word/sense links. No Prisma dependency is installed in this checkout. On 2026-12-02 the combined draft passed Prisma CLI 7.10.1 validation using a temporary npm-exec cache. No database validation or migration was performed; see the [validation evidence](concrete-data-schema.md#verification).

The installed package is Zod 3.24.2. The draft targets that API without upgrading it. The [Zod v3 documentation](https://v3.zod.dev/) did not expose readable text through the browser extraction; local package declarations and focused execution are the validation source. Record executed checks in the workshop task, not inferred runtime integration.
