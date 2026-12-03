# Database entity–relationship diagrams

Atlas version 2, 2026-12-02. These formal ER diagrams describe the **proposed Prisma model**, not a deployed database. All 23 named models and every scalar field are represented. [Read the atlas guide](README.md) before the details.

`||` means exactly one; `o|` zero or one; `o{` zero or many. Edges describe declared relations. PK = primary key, FK = foreign-key field, UK = independently unique field. Composite uniqueness is listed below each chart; a component alone is not unique. Nullable fields are labeled. Boxes without attributes refer to models detailed on another chart. Implicit many-to-many links are shown logically; Prisma creates additional join tables during migration. These charts are not an inventory of generated SQL tables.

The diagrams show schema-permitted minimums. Application publication rules requiring artists, translations, evidence and explicit topic status coverage are stated alongside them. Cross-field rules such as the variant XOR need the eventual database CHECK and transactional writers.

Worked examples below use short labels such as E1 and W1 in place of real UUIDs. They show selected records and fields, not complete validated payloads, seed data or an exhaustive dictionary. Fictitious records are not evidence of a tool result or a deployed database.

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

### Worked example — the records behind hablemos

Here is a small view of what the database relationships would look like for **hablemos**. Follow the IDs to see how the records connect.

```mermaid
flowchart TB
    W["WrittenForm W1<br/>spelling = hablemos<br/>language = es"]
    A["FormAnalysis A1<br/>formId = W1<br/>entryId = E1<br/>revisionId = R1<br/>Present subjunctive, first-person plural"]
    E["DictionaryEntry E1<br/>lemma = hablar<br/>partOfSpeech = VERB<br/>language = es"]
    R["MorphologyRevision R1<br/>entryId = E1<br/>schemaVersion = lexical-v1<br/>Records import coverage and sources"]
    W -->|"has this analysis"| A
    A -->|"identifies the dictionary word"| E
    A -->|"belongs to this import snapshot"| R
    E -->|"has this current snapshot"| R
```

In ordinary words: **W1 is what we saw, A1 explains its grammar, E1 is the reusable dictionary word, and R1 records the coverage of the imported grammar.** In the actual grammar JSON, the selected values include `verbForm=FINITE`, `mood=SUBJUNCTIVE`, `tense=PRESENT`, `person=FIRST` and `number=PLURAL`, each inside its `KNOWN` feature wrapper. This is one valid combination, not separate lists of interchangeable values.

Only one form is drawn. Adding the entry still requires collecting all forms supported by the selected source/version. The example does not claim that an import has run or that its coverage is complete.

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

### Worked example — meanings are shared, translations are separate rows

Continue with **DictionaryEntry E1 = hablar**. Suppose **Sense S1** is a supported meaning translated as **speak** or **talk**. Both English alternatives belong to S1; they are not duplicated for every inflected form.

```mermaid
flowchart TB
    E["DictionaryEntry E1<br/>hablar"] --> S["Sense S1<br/>entryId = E1<br/>displayOrder = 0"]
    S --> T1["SenseTranslation T1<br/>senseId = S1<br/>text = speak<br/>displayOrder = 0"]
    S --> T2["SenseTranslation T2<br/>senseId = S1<br/>text = talk<br/>displayOrder = 1"]
    S --> U["SenseUsage U1<br/>senseId = S1<br/>geographicScope = UNSPECIFIED<br/>slang = UNKNOWN"]
```

U1 illustrates **unfinished usage assessment**, not a claim that the word is slang or is used everywhere. Its stage must not be marked COMPLETE while that required assessment remains unknown. No EnglishComparison is invented merely to fill a table; a comparison needs a specific English counterpart and supported assessments. No definitions, example sentences or lyric translations are stored in these rows.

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

### Worked example — keep sound changes and diminutives separate

This is a **candidate relationship illustration**, not a confirmed lexical import. If evidence supports these relationships, **apretadito** can be represented as a diminutive of adjective **apretado**, and **apretaito** as a spelling variant of that diminutive.

```mermaid
flowchart LR
    W1["WrittenForm W3<br/>apretaito"] --> V["SpellingVariant V1<br/>formId = W3<br/>targetFormationId = F1<br/>targetAnalysisId = null<br/>state = CANDIDATE"]
    V --> F["FormationAnalysis F1<br/>formId = W2<br/>entryId = E2<br/>kind = DIMINUTIVE<br/>state = CANDIDATE"]
    W2["WrittenForm W2<br/>apretadito"] --> F
    F --> E["DictionaryEntry E2<br/>apretado · ADJECTIVE"]
```

V1 says which spelling changed; F1 says which word formation it represents. Neither candidate enters normal accepted lookup yet. Only supported meanings are connected through VariantSense and FormationSense; empty links do not mean “use every meaning.” If the derived word has a distinct established meaning of its own, it needs a separate dictionary entry.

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

### Worked example — some information arrived, but the work is not complete

Suppose a tool supplied a supported analysis for **hablemos**, but coverage of **hablar** is still unresolved. We can record the source without falsely marking the whole grammar stage complete. **ExampleTool** and **demo-v1** below are fictional labels, not a selected provider or actual result.

```mermaid
flowchart TB
    P["SourceEvidence P1<br/>kind = PROGRAMMATIC<br/>sourceName = ExampleTool<br/>sourceVersion = demo-v1"]
    P --> A["FormAnalysis A1<br/>One supported analysis of hablemos"]
    P --> R["MorphologyRevision R1<br/>entryId = E1<br/>coverage = PARTIAL"]
    P --> STATUS["EntryEnrichment<br/>entryId = E1<br/>stage = MORPHOLOGY<br/>state = UNRESOLVED"]
```

A source record answers **“where did this information come from?”** A completion record answers **“did we finish this part of the work?”** These are different questions. A network failure would be FAILED, not completed uncertainty. When coverage is actually established, the adapter can report the appropriate completed state; the example does not demonstrate that happening.

## ER-05 — Songs, artist credits, grammar and selected vocabulary

Artist creditOrder is display metadata, never lyric order. Publication requires at least one artist. Each snapshot includes all 69 topic statuses. Only READY topics carry counts (including genuine zero); other topics have null counts and are omitted from learner results. One unavailable topic does not hide supported topics. Rates are derived from counts and countedWordCount, never stored separately. Song-word links are selected and unordered; owner exclusions survive automatic selection. No lyrics, sentence translations or occurrence positions are stored.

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
        String schemaVersion
        GrammarCountingPolicy countingPolicy
        Int fullSongWordCount
        Int countedWordCount
        String analyzerVersion
        String segmentationVersion
        String topicSetVersion
        DateTime analyzedAt
    }
    SongGrammarTopicResult {
        String songId PK, FK
        GrammarTopicCode topicCode PK
        GrammarTopicState state
        Int occurrenceCount "nullable"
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
    SongGrammarProfile ||--o{ SongGrammarTopicResult : summarizes
    Song ||--o{ SongWord : selects
    DictionaryEntry ||--o{ SongWord : referenced_word
    SongWord ||--o{ SongWordSense : specifies
    Sense ||--o{ SongWordSense : supported_meaning
```

- `SongArtist(songId, artistId)`: composite primary key.
- `SongArtist(songId, creditOrder)`: composite uniqueness.
- `SongGrammarTopicResult(songId, topicCode)`: composite primary key.
- `SongWord(songId, entryId)`: composite primary key.
- `SongWordSense(songId, entryId, senseId)`: composite primary key.

### Worked example — a song highlights hablar without storing a lyric

Use a fictional catalogue song, **Song1**, with one credited artist. Its vocabulary selection includes **E1 = hablar**, with optional meaning **S1**. Short IDs and the song details below are illustrative.

```mermaid
flowchart TB
    SONG["Song Song1<br/>title = Example Song<br/>youtubeVideoId = catalogue video ID"]
    SONG --> CREDIT["SongArtist<br/>songId = Song1<br/>artistId = Artist1<br/>creditOrder = 0"]
    CREDIT --> ARTIST["Artist Artist1<br/>name = Example Artist"]
    SONG --> WORD["SongWord<br/>entryId = E1, hablar<br/>automaticSelected = true<br/>ownerOverride = INHERIT"]
    WORD --> MEANING["SongWordSense<br/>entryId = E1, senseId = S1<br/>automaticSelected = true<br/>ownerOverride = INHERIT"]
    SONG --> PROFILE["SongGrammarProfile<br/>countedWordCount = 200"]
    PROFILE --> COUNT["SongGrammarTopicResult<br/>topicCode = PRESENT_SUBJUNCTIVE<br/>state = READY<br/>occurrenceCount = 4"]
```

The displayed rate for that topic is **2 occurrences per 100 retained words**: `100 × 4 / 200`. The example shows just one topic row; the snapshot records all 69 topic statuses, but only READY topics have counts. Another topic may be FAILED with a null count while this result remains available. The totals are invented to explain the calculation, not measurements of a real song. There is no sentence text, word order or lyric position in these records.
