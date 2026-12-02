# Database entity–relationship diagrams

Atlas version 1, 2026-12-02. These formal ER diagrams describe the **proposed Prisma model**, not a deployed database. All 23 named models and every scalar field are represented. [Read the atlas guide](README.md) before the details.

`||` means exactly one; `o|` zero or one; `o{` zero or many. Edges describe declared relations. PK = primary key, FK = foreign-key field, UK = independently unique field. Composite uniqueness is listed below each chart; a component alone is not unique. Nullable fields are labeled. Boxes without attributes refer to models detailed on another chart. Implicit many-to-many links are shown logically; Prisma creates additional join tables during migration. These charts are not an inventory of generated SQL tables.

The diagrams show schema-permitted minimums. Application publication rules requiring artists, translations, evidence and complete topic coverage are stated alongside them. Cross-field rules such as the variant XOR need the eventual database CHECK and transactional writers.

## ER-01 — Dictionary identities and forms

A spelling can have several analyses and refer to several canonical entries. Each analysis belongs to the same entry as its morphology snapshot. The database permits a missing snapshot during preparation; the write contract requires an explicit snapshot before publication. Complete-for-source is a coverage claim, not a guarantee that all Spanish forms are known.

```mermaid
erDiagram
    accTitle: ER-01 - Dictionary identities and forms
    accDescr: Proposed schema fields and relationships for dictionary identities and forms.
    DictionaryEntry {
        String id PK
        String language
        String lemma
        String lemmaKey
        PartOfSpeech partOfSpeech
        Int homographIndex
        DateTime createdAt
        DateTime updatedAt
    }
    WrittenForm {
        String id PK
        String language
        String spelling
        String spellingKey
    }
    FormAnalysis {
        String id PK
        String entryId FK
        String formId FK
        String revisionId FK
        String analysisKey
        Json grammar
    }
    MorphologyRevision {
        String id PK
        String entryId FK, UK
        CoverageState coverage
        Int importedAnalysisCount
        String schemaVersion
        DateTime importedAt
    }
    DictionaryEntry ||--o{ FormAnalysis : interprets
    WrittenForm ||--o{ FormAnalysis : has
    DictionaryEntry ||--o| MorphologyRevision : current_snapshot
    MorphologyRevision ||--o{ FormAnalysis : contains
```

- `DictionaryEntry(language, lemmaKey, partOfSpeech, homographIndex)`: composite uniqueness.
- `WrittenForm(language, spellingKey)`: composite uniqueness.
- `FormAnalysis(entryId, id)`: composite uniqueness.
- `FormAnalysis(entryId, formId, analysisKey)`: composite uniqueness.
- `MorphologyRevision(entryId, id)`: composite uniqueness.

## ER-02 — Meanings, translations and regional usage

A meaning has ordered English translations. Each usage claim keeps its geography and registers together. GENERAL, REGIONAL and UNSPECIFIED have different meanings. Cognate and false-friend assessments refer to a specific English word. At least one translation per accepted sense is a write-contract rule; SQL foreign keys alone permit zero.

```mermaid
erDiagram
    accTitle: ER-02 - Meanings, translations and regional usage
    accDescr: Proposed schema fields and relationships for meanings, translations and regional usage.
    Sense {
        String id PK
        String entryId FK
        Int displayOrder
        Json lexicalProperties
    }
    SenseTranslation {
        String id PK
        String senseId FK
        String language
        String text
        String translationKey
        Int displayOrder
    }
    SenseUsage {
        String id PK
        String senseId FK
        GeographicScope geographicScope
        RegisterCode[] registers
        Assessment slang
    }
    EnglishComparison {
        String id PK
        String senseId FK
        String englishWord
        String englishWordKey
        Assessment cognate
        Assessment falseFriend
    }
    Region {
        String id PK
        String code UK
        String name
        RegionKind kind
    }
    DictionaryEntry ||--o{ Sense : has
    Sense ||--o{ SenseTranslation : translates
    Sense ||--o{ SenseUsage : describes
    Sense ||--o{ EnglishComparison : compares
    SenseUsage }o--o{ Region : scoped_to
    FormAnalysis }o--o{ Region : varieties
```

- `Sense(entryId, id)`: composite uniqueness.
- `Sense(entryId, displayOrder)`: composite uniqueness.
- `SenseTranslation(senseId, language, translationKey)`: composite uniqueness.
- `SenseTranslation(senseId, displayOrder)`: composite uniqueness.
- `EnglishComparison(senseId, englishWordKey)`: composite uniqueness.

## ER-03 — Spelling variants, diminutives and lexical relations

Exactly one variant target is required: FormAnalysis XOR FormationAnalysis. Only accepted relations are used for normal lookup. An accepted spelling variant cannot target a candidate formation. Composite foreign keys keep all linked meanings within the target/base entry. Empty applicability means none established, not every meaning. A supported apretaito variant can point to an apretadito diminutive formation of adjective apretado.

```mermaid
erDiagram
    accTitle: ER-03 - Spelling variants, diminutives and lexical relations
    accDescr: Proposed schema fields and relationships for spelling variants, diminutives and lexical relations.
    SpellingVariant {
        String id PK
        String formId FK
        String entryId FK
        String targetAnalysisId FK "nullable"
        String targetFormationId FK "nullable"
        VariantKind kind
        DecisionState state
    }
    VariantSense {
        String variantId PK, FK
        String entryId FK
        String senseId PK, FK
    }
    FormationAnalysis {
        String id PK
        String formId FK
        String entryId FK
        FormationKind kind
        DecisionState state
        Json grammar
        String analysisKey
    }
    FormationSense {
        String formationId PK, FK
        String entryId FK
        String senseId PK, FK
    }
    EntryRelation {
        String id PK
        String sourceEntryId FK
        String targetEntryId FK
        EntryRelationKind kind
        DecisionState state
    }
    WrittenForm ||--o{ SpellingVariant : observed_spelling
    DictionaryEntry ||--o{ SpellingVariant : canonical_entry
    FormAnalysis |o--o{ SpellingVariant : optional_analysis_target
    FormationAnalysis |o--o{ SpellingVariant : optional_formation_target
    SpellingVariant ||--o{ VariantSense : permits
    Sense ||--o{ VariantSense : applicable_meaning
    WrittenForm ||--o{ FormationAnalysis : derived_spelling
    DictionaryEntry ||--o{ FormationAnalysis : base_entry
    FormationAnalysis ||--o{ FormationSense : permits
    Sense ||--o{ FormationSense : applicable_meaning
    DictionaryEntry ||--o{ EntryRelation : source
    DictionaryEntry ||--o{ EntryRelation : target
```

- `SpellingVariant(entryId, id)`: composite uniqueness.
- `SpellingVariant(formId, targetAnalysisId, kind)`: composite uniqueness.
- `SpellingVariant(formId, targetFormationId, kind)`: composite uniqueness.
- `VariantSense(variantId, senseId)`: composite primary key.
- `FormationAnalysis(entryId, id)`: composite uniqueness.
- `FormationAnalysis(formId, entryId, kind, analysisKey)`: composite uniqueness.
- `FormationSense(formationId, senseId)`: composite primary key.
- `EntryRelation(sourceEntryId, targetEntryId, kind)`: composite uniqueness.

## ER-04 — Evidence and enrichment completion

Evidence stores source/version and independent lexical record identifiers, never raw responses or lyric context. PENDING, COMPLETE, UNRESOLVED, UNSUPPORTED and FAILED are distinct. Completed claims require evidence through the write contract. Current snapshots/statuses do not implement the deferred revision-history or refresh workflow.

```mermaid
erDiagram
    direction LR
    accTitle: ER-04 - Evidence and enrichment completion
    accDescr: Proposed schema fields and relationships for evidence and enrichment completion.
    SourceEvidence {
        String id PK
        SourceKind kind
        String sourceName
        String sourceVersion "nullable"
        String adapterVersion
        DateTime retrievedAt
        String recordKey "nullable"
    }
    EntryEnrichment {
        String id PK
        String entryId FK
        EnrichmentStage stage
        CompletionState state
        DateTime completedAt "nullable"
    }
    DictionaryEntry ||--o{ EntryEnrichment : has_stage
    SourceEvidence }o--o{ EntryEnrichment : supports_completion
    SourceEvidence }o--o{ MorphologyRevision : supports_coverage
    SourceEvidence }o--o{ FormAnalysis : supports_analysis
    SourceEvidence }o--o{ Sense : supports_meaning
    SourceEvidence }o--o{ SenseUsage : supports_usage
    SourceEvidence }o--o{ EnglishComparison : supports_comparison
    SourceEvidence }o--o{ SpellingVariant : supports_variant
    SourceEvidence }o--o{ FormationAnalysis : supports_formation
    SourceEvidence }o--o{ EntryRelation : supports_relation
```

- `EntryEnrichment(entryId, stage)`: composite uniqueness.

## ER-05 — Songs, artist credits, grammar and selected vocabulary

Artist creditOrder is display metadata, never lyric order. Publication requires at least one artist. READY profiles require all 69 topic results including zero; UNRESOLVED profiles have no counts and are hidden from students. Rates are derived from counts and countedWordCount, never stored separately. Song-word links are selected and unordered; owner exclusions survive automatic selection. No lyrics, sentence translations or occurrence positions are stored.

```mermaid
erDiagram
    accTitle: ER-05 - Songs, artist credits, grammar and selected vocabulary
    accDescr: Proposed schema fields and relationships for songs, artist credits, grammar and selected vocabulary.
    Song {
        String id PK
        String youtubeVideoId UK
        String title
        DateTime createdAt
        DateTime updatedAt
    }
    Artist {
        String id PK
        String name
    }
    SongArtist {
        String songId PK, FK
        String artistId PK, FK
        Int creditOrder
    }
    SongGrammarProfile {
        String songId PK, FK
        SongGrammarState state
        GrammarCountingPolicy countingPolicy
        Int fullSongWordCount
        Int countedWordCount
        Int unresolvedItemCount
        String analyzerVersion
        String segmentationVersion
        String topicSetVersion
        DateTime analyzedAt
    }
    SongGrammarTopicCount {
        String songId PK, FK
        GrammarTopicCode topicCode PK
        Int occurrenceCount
    }
    SongWord {
        String songId PK, FK
        String entryId PK, FK
        Boolean automaticSelected
        OwnerOverride ownerOverride
    }
    SongWordSense {
        String songId PK, FK
        String entryId PK, FK
        String senseId PK, FK
        Boolean automaticSelected
        OwnerOverride ownerOverride
    }
    Song ||--o{ SongArtist : credits
    Artist ||--o{ SongArtist : credited_in
    Song ||--o| SongGrammarProfile : current_result
    SongGrammarProfile ||--o{ SongGrammarTopicCount : counts
    Song ||--o{ SongWord : selects
    DictionaryEntry ||--o{ SongWord : referenced_word
    SongWord ||--o{ SongWordSense : specifies
    Sense ||--o{ SongWordSense : supported_meaning
```

- `SongArtist(songId, artistId)`: composite primary key.
- `SongArtist(songId, creditOrder)`: composite uniqueness.
- `SongGrammarTopicCount(songId, topicCode)`: composite primary key.
- `SongWord(songId, entryId)`: composite primary key.
- `SongWordSense(songId, entryId, senseId)`: composite primary key.
