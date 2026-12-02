<!-- Generated from ../entities.md; edit the Mermaid source and regenerate. -->

# Database entity–relationship diagrams

Atlas version 1, 2026-12-02. These formal ER diagrams describe the **proposed Prisma model**, not a deployed database. All 23 named models and every scalar field are represented. [Read the atlas guide](../README.md) before the details.

`||` means exactly one; `o|` zero or one; `o{` zero or many. Edges describe declared relations. PK = primary key, FK = foreign-key field, UK = independently unique field. Composite uniqueness is listed below each chart; a component alone is not unique. Nullable fields are labeled. Boxes without attributes refer to models detailed on another chart. Implicit many-to-many links are shown logically; Prisma creates additional join tables during migration. These charts are not an inventory of generated SQL tables.

The diagrams show schema-permitted minimums. Application publication rules requiring artists, translations, evidence and complete topic coverage are stated alongside them. Cross-field rules such as the variant XOR need the eventual database CHECK and transactional writers.

## ER-01 — Dictionary identities and forms

A spelling can have several analyses and refer to several canonical entries. Each analysis belongs to the same entry as its morphology snapshot. The database permits a missing snapshot during preparation; the write contract requires an explicit snapshot before publication. Complete-for-source is a coverage claim, not a guarantee that all Spanish forms are known.

![Proposed schema fields and relationships for dictionary identities and forms.](./entities-1.svg "ER-01 - Dictionary identities and forms")

- `DictionaryEntry(language, lemmaKey, partOfSpeech, homographIndex)`: composite uniqueness.
- `WrittenForm(language, spellingKey)`: composite uniqueness.
- `FormAnalysis(entryId, id)`: composite uniqueness.
- `FormAnalysis(entryId, formId, analysisKey)`: composite uniqueness.
- `MorphologyRevision(entryId, id)`: composite uniqueness.

## ER-02 — Meanings, translations and regional usage

A meaning has ordered English translations. Each usage claim keeps its geography and registers together. GENERAL, REGIONAL and UNSPECIFIED have different meanings. Cognate and false-friend assessments refer to a specific English word. At least one translation per accepted sense is a write-contract rule; SQL foreign keys alone permit zero.

![Proposed schema fields and relationships for meanings, translations and regional usage.](./entities-2.svg "ER-02 - Meanings, translations and regional usage")

- `Sense(entryId, id)`: composite uniqueness.
- `Sense(entryId, displayOrder)`: composite uniqueness.
- `SenseTranslation(senseId, language, translationKey)`: composite uniqueness.
- `SenseTranslation(senseId, displayOrder)`: composite uniqueness.
- `EnglishComparison(senseId, englishWordKey)`: composite uniqueness.

## ER-03 — Spelling variants, diminutives and lexical relations

Exactly one variant target is required: FormAnalysis XOR FormationAnalysis. Only accepted relations are used for normal lookup. An accepted spelling variant cannot target a candidate formation. Composite foreign keys keep all linked meanings within the target/base entry. Empty applicability means none established, not every meaning. A supported apretaito variant can point to an apretadito diminutive formation of adjective apretado.

![Proposed schema fields and relationships for spelling variants, diminutives and lexical relations.](./entities-3.svg "ER-03 - Spelling variants, diminutives and lexical relations")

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

![Proposed schema fields and relationships for evidence and enrichment completion.](./entities-4.svg "ER-04 - Evidence and enrichment completion")

- `EntryEnrichment(entryId, stage)`: composite uniqueness.

## ER-05 — Songs, artist credits, grammar and selected vocabulary

Artist creditOrder is display metadata, never lyric order. Publication requires at least one artist. READY profiles require all 69 topic results including zero; UNRESOLVED profiles have no counts and are hidden from students. Rates are derived from counts and countedWordCount, never stored separately. Song-word links are selected and unordered; owner exclusions survive automatic selection. No lyrics, sentence translations or occurrence positions are stored.

![Proposed schema fields and relationships for songs, artist credits, grammar and selected vocabulary.](./entities-5.svg "ER-05 - Songs, artist credits, grammar and selected vocabulary")

- `SongArtist(songId, artistId)`: composite primary key.
- `SongArtist(songId, creditOrder)`: composite uniqueness.
- `SongGrammarTopicCount(songId, topicCode)`: composite primary key.
- `SongWord(songId, entryId)`: composite primary key.
- `SongWordSense(songId, entryId, senseId)`: composite primary key.
