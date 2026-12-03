# Database entity–relationship diagrams

Atlas version 2, 2026-12-02. These formal ER diagrams describe the **proposed Prisma model**, not a deployed database. All 23 named models and every scalar field are represented. [Read the atlas guide](../README.md) before the details.

`||` means exactly one; `o|` zero or one; `o{` zero or many. Edges describe declared relations. PK = primary key, FK = foreign-key field, UK = independently unique field. Composite uniqueness is listed below each chart; a component alone is not unique. Nullable fields are labeled. Boxes without attributes refer to models detailed on another chart. Implicit many-to-many links are shown logically; Prisma creates additional join tables during migration. These charts are not an inventory of generated SQL tables.

The diagrams show schema-permitted minimums. Application publication rules requiring artists, translations, evidence and explicit topic status coverage are stated alongside them. Cross-field rules such as the variant XOR need the eventual database CHECK and transactional writers.

Worked examples below use short labels such as E1 and W1 in place of real UUIDs. They show selected records and fields, not complete validated payloads, seed data or an exhaustive dictionary. Fictitious records are not evidence of a tool result or a deployed database.

## ER-01 — Dictionary identities and forms

A spelling can have several analyses and refer to several canonical entries. Each analysis belongs to the same entry as its morphology snapshot. The database permits a missing snapshot during preparation; the write contract requires an explicit snapshot before publication. Complete-for-source is a coverage claim, not a guarantee that all Spanish forms are known.

![Proposed schema fields and relationships for dictionary identities and forms.](./entities-1.svg "ER-01 - Dictionary identities and forms")

- `DictionaryEntry(language, lemmaKey, partOfSpeech, homographIndex)`: composite uniqueness.
- `WrittenForm(language, spellingKey)`: composite uniqueness.
- `FormAnalysis(entryId, id)`: composite uniqueness.
- `FormAnalysis(entryId, formId, analysisKey)`: composite uniqueness.
- `MorphologyRevision(entryId, id)`: composite uniqueness.

### Worked example — the records behind hablemos

Here is a small view of what the database relationships would look like for **hablemos**. Follow the IDs to see how the records connect.

![diagram](./entities-2.svg)

In ordinary words: **W1 is what we saw, A1 explains its grammar, E1 is the reusable dictionary word, and R1 records the coverage of the imported grammar.** In the actual grammar JSON, the selected values include `verbForm=FINITE`, `mood=SUBJUNCTIVE`, `tense=PRESENT`, `person=FIRST` and `number=PLURAL`, each inside its `KNOWN` feature wrapper. This is one valid combination, not separate lists of interchangeable values.

Only one form is drawn. Adding the entry still requires collecting all forms supported by the selected source/version. The example does not claim that an import has run or that its coverage is complete.

## ER-02 — Meanings, translations and regional usage

A meaning has ordered English translations. Each usage claim keeps its geography and registers together. GENERAL, REGIONAL and UNSPECIFIED have different meanings. Cognate and false-friend assessments refer to a specific English word. At least one translation per accepted sense is a write-contract rule; SQL foreign keys alone permit zero.

![Proposed schema fields and relationships for meanings, translations and regional usage.](./entities-3.svg "ER-02 - Meanings, translations and regional usage")

- `Sense(entryId, id)`: composite uniqueness.
- `Sense(entryId, displayOrder)`: composite uniqueness.
- `SenseTranslation(senseId, language, translationKey)`: composite uniqueness.
- `SenseTranslation(senseId, displayOrder)`: composite uniqueness.
- `EnglishComparison(senseId, englishWordKey)`: composite uniqueness.

### Worked example — meanings are shared, translations are separate rows

Continue with **DictionaryEntry E1 = hablar**. Suppose **Sense S1** is a supported meaning translated as **speak** or **talk**. Both English alternatives belong to S1; they are not duplicated for every inflected form.

![diagram](./entities-4.svg)

U1 illustrates **unfinished usage assessment**, not a claim that the word is slang or is used everywhere. Its stage must not be marked COMPLETE while that required assessment remains unknown. No EnglishComparison is invented merely to fill a table; a comparison needs a specific English counterpart and supported assessments. No definitions, example sentences or lyric translations are stored in these rows.

## ER-03 — Spelling variants, diminutives and lexical relations

Exactly one variant target is required: FormAnalysis XOR FormationAnalysis. Only accepted relations are used for normal lookup. An accepted spelling variant cannot target a candidate formation. Composite foreign keys keep all linked meanings within the target/base entry. Empty applicability means none established, not every meaning. A supported apretaito variant can point to an apretadito diminutive formation of adjective apretado.

![Proposed schema fields and relationships for spelling variants, diminutives and lexical relations.](./entities-5.svg "ER-03 - Spelling variants, diminutives and lexical relations")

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

![diagram](./entities-6.svg)

V1 says which spelling changed; F1 says which word formation it represents. Neither candidate enters normal accepted lookup yet. Only supported meanings are connected through VariantSense and FormationSense; empty links do not mean “use every meaning.” If the derived word has a distinct established meaning of its own, it needs a separate dictionary entry.

## ER-04 — Evidence and enrichment completion

Evidence stores source/version and independent lexical record identifiers, never raw responses or lyric context. PENDING, COMPLETE, UNRESOLVED, UNSUPPORTED and FAILED are distinct. Completed claims require evidence through the write contract. Current snapshots/statuses do not implement the deferred revision-history or refresh workflow.

![Proposed schema fields and relationships for evidence and enrichment completion.](./entities-7.svg "ER-04 - Evidence and enrichment completion")

- `EntryEnrichment(entryId, stage)`: composite uniqueness.

### Worked example — some information arrived, but the work is not complete

Suppose a tool supplied a supported analysis for **hablemos**, but coverage of **hablar** is still unresolved. We can record the source without falsely marking the whole grammar stage complete. **ExampleTool** and **demo-v1** below are fictional labels, not a selected provider or actual result.

![diagram](./entities-8.svg)

A source record answers **“where did this information come from?”** A completion record answers **“did we finish this part of the work?”** These are different questions. A network failure would be FAILED, not completed uncertainty. When coverage is actually established, the adapter can report the appropriate completed state; the example does not demonstrate that happening.

## ER-05 — Songs, artist credits, grammar and selected vocabulary

Artist creditOrder is display metadata, never lyric order. Publication requires at least one artist. Each snapshot includes all 69 topic statuses. Only READY topics carry counts (including genuine zero); other topics have null counts and are omitted from learner results. One unavailable topic does not hide supported topics. Rates are derived from counts and countedWordCount, never stored separately. Song-word links are selected and unordered; owner exclusions survive automatic selection. No lyrics, sentence translations or occurrence positions are stored.

![Proposed schema fields and relationships for songs, artist credits, grammar and selected vocabulary.](./entities-9.svg "ER-05 - Songs, artist credits, grammar and selected vocabulary")

- `SongArtist(songId, artistId)`: composite primary key.
- `SongArtist(songId, creditOrder)`: composite uniqueness.
- `SongGrammarTopicResult(songId, topicCode)`: composite primary key.
- `SongWord(songId, entryId)`: composite primary key.
- `SongWordSense(songId, entryId, senseId)`: composite primary key.

### Worked example — a song highlights hablar without storing a lyric

Use a fictional catalogue song, **Song1**, with one credited artist. Its vocabulary selection includes **E1 = hablar**, with optional meaning **S1**. Short IDs and the song details below are illustrative.

![diagram](./entities-10.svg)

The displayed rate for that topic is **2 occurrences per 100 retained words**: `100 × 4 / 200`. The example shows just one topic row; the snapshot records all 69 topic statuses, but only READY topics have counts. Another topic may be FAILED with a null count while this result remains available. The totals are invented to explain the calculation, not measurements of a real song. There is no sentence text, word order or lyric position in these records.
