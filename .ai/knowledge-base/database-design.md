# Database design workshop

Started 2026-12-01. **Accepted concepts and concrete schema drafts; no implemented tables or changed AI calls.** Working direction: PostgreSQL with Prisma and selectively validated JSONB, following the [database research](../research/database-model-choice.md). The user authorized revisiting prior modeling choices and requested diagrams, clarifying questions and incremental documentation. Accepted decisions are recorded below; concrete field/schema drafting is complete to the scope in the [combined schema note](concrete-data-schema.md). Provider integration remains future work.

See the [design task](../tasks/database-model-design.md) for progress. Existing [data relationships](data-model.md) document current code; this page is the proposed replacement design, not a second description of implemented behavior.

## Product review follow-up — 2026-12-02

[Core product intent](product-intent.md) records the latest answers. D38 permits cumulative coverage through different excerpt lessons; D39 replaces all-or-nothing song grammar hiding with independent topic availability; D40 gates clicks per word. D41/D42 now define minimum word readiness and failure isolation; D43/D44 settle advance catalogue classification and filter → song → excerpt preparation. UI, curriculum mappings and detailed job/selection rules remain deferred. The isolated drafts and diagrams now implement D39–D44 at contract level; see [alignment evidence](../tasks/backend-contract-alignment.md). Earlier workshop completion statements describe that checkpoint, not closure of these follow-up choices.

## Existing product constraints

Source: [dictionary requirements](dictionary-evolution.md), [learning units](learning-insights.md) and the latest accepted [retention decision](decisions/lyric-retention.md).

- Spanish source dictionary; learners can inspect all meanings, not just one contextual meaning.
- Written forms remain individually identifiable and searchable; canonical expressions have their own meanings and link to words.
- Sense-level region/register and cognate information where meanings differ. Unknown is distinct from false.
- D41/D42 replace the all-word-enrichments opening gate: require a supported English dictionary meaning and known POS per available word, isolate word failures, and retain required lesson-level preparation. Optional enrichments and later relationships do not gate otherwise ready words.
- Keep source/version and completeness evidence for initial enrichment. Detailed refresh triggers, revision-history retention, rollback and owner-feedback workflow optimization are future scope under D18; retain the earlier proposal without making it a current implementation prerequisite. No routine manual approval gate.
- Persist independent dictionary content and unordered catalogue associations. No server lyric/excerpt collection, reconstructable ordered song-word index, learner progress or learner saved-word feature.
- Owner-selected excerpts may be stored in browser localStorage under the newer accepted exception; eligibility and policy remain separate from server storage. Older memory-only excerpt notes are superseded by that decision.

## Workshop sequence

| Piece | Questions to settle | Status |
| --- | --- | --- |
| 1. Dictionary identity and meanings | Written form versus dictionary entry; shared senses and translation contents | Shared meanings and no definitions/examples agreed; remaining identity details open |
| 2. Grammar, expressions and usage | Coherent analysis alternatives, expression components, regions/register/cognates | Local grammar and all supported forms on entry creation agreed; tool and detailed representation open |
| 3. Initial enrichment lifecycle | Required categories, candidates, completeness and failure handling | Current scope; refresh/revision workflow deferred under D18 |
| 4. Catalogue and temporary activity | Allowed references, source occurrences, excerpt selection/cache and readiness | Upcoming |
| 5. Contracts | Prisma persistence, AI/Zod outputs, API/frontend payloads and mappings | Upcoming |

## Piece 1: shared meanings and written forms

A written form is what appears in text (such as `casas`). Its identity is preserved in local form records under D03/D06; a morphology tool supplies the initial data and future refreshes. A dictionary entry holds reusable lexical information (such as `casa`). A form analysis links the two and describes that particular interpretation (plural noun). A sense is one distinct meaning of a dictionary entry. These are logical concepts; diagram boxes do not yet mandate exact tables or field names.

```mermaid
flowchart TD
    F["Written form<br/>casas, fui"] -->|"one or more possible analyses"| A["Form analysis<br/>grammatical interpretation"]
    A -->|"identifies"| E["Dictionary entry<br/>casa, ser, ir"]
    E -->|"one or more meanings"| S["Sense<br/>English translation alternatives"]
    S --> U["Meaning-specific usage<br/>region, register, cognates"]
```

Confirmed in D01 on 2026-12-01: `casa` and `casas` retain distinct written-form records but share reusable meanings through a dictionary entry. Display form-specific grammar alongside those meanings. This revises independent enrichment of every form while preserving lookup by written form. A form must be able to link to multiple entries/analyses (`fui` can relate to `ser` or `ir`); do not impose one form → one lemma. The activity's current-context interpretation is separate from dictionary-wide possibilities.

Canonical expression entries and components are deferred to Piece 2. Homographs and sense identity across splits/merges require further design; do not assume normalized spelling alone is the final dictionary-entry uniqueness rule.

## Decision register

| ID | Decision | Status |
| --- | --- | --- |
| D01 | Inflected forms share reusable meanings through a dictionary entry and retain their own grammatical analysis and searchable written-form identity. | Accepted 2026-12-01 |
| D02 | Sense content uses English translation alternatives without definition or example fields. Do not request or generate definitions/examples as part of this sense-enrichment contract. | Accepted 2026-12-01 |
| D03 | When adding a canonical dictionary entry, collect and store its grammar and all supported forms, not only the observed form. Coverage is relative to the selected source/version; unsupported or conflicting analyses remain explicit. | Accepted 2026-12-01 |
| D06 | Persist accepted grammar and form mappings in our own database. Normal reads use local data; tools support initial population, new-word discovery and deliberate refresh. Tool selection is deferred. | Accepted 2026-12-01 |
| D11 | Geographic usage supports both countries and broader regions. Unspecified geography remains unknown, not universal usage. | Accepted 2026-12-01 |
| D19 | Predictable diminutives retaining the base lexical category and meaning reuse applicable base senses through an explicit formation analysis. Preserve the written form, grammar and diminutive information; create a separate entry for an established distinct lexical meaning. | Accepted 2026-12-01 |
| D20 | Preserve separate lexical identities for pronominal verbs when their meanings differ. Identify candidates programmatically, consult lexical evidence and context, and use contextual AI for unresolved cases. A clitic or suffix alone does not establish a new entry. | Principle accepted 2026-12-01; identification direction accepted 2026-12-02; resolver unimplemented |
| D21 | Use a YouTube video ID as the minimal song reference. Later support selected vocabulary/sense links and grammatical-topic occurrence counts, including combined criteria and compound-group counting. Analyze the full song temporarily; retain aggregates and coverage, not lyrics or occurrence positions. | Direction confirmed 2026-12-01 and counting principles accepted 2026-12-02; scope expanded for concrete design by D27; physical fields and exact metrics open |
| D22 | Preserve accents in exact written-form identity and lookup; `se` and `sé` remain distinct, with multiple analyses allowed for `sé`. Any accent-insensitive search only suggests alternatives and cannot merge or silently correct forms. | Accepted 2026-12-02 |
| D12 | Confirmed spelling variants share the canonical dictionary entry and applicable meanings, while preserving each searchable written form and the original spelling in the activity. Similarity alone cannot establish equivalence; linked spellings do not make every sense interchangeable. | Accepted 2026-12-02; relation fields and resolver remain unimplemented |
| D23 | Historical rule hid all song grammar when any grammar remained unresolved. | Superseded by D39/D40 on 2026-12-02; removed from current draft contracts during D39–D44 alignment |
| D24 | Current sentence display uses whole-sentence translations; do not require a separate grammatical-group object, explanation or frontend/API contract. Retain compound recognition as a possible internal need for future song grammar counts. | Scope clarified 2026-12-02; prior group-output proposal deferred |
| D25 | Each meaning-level English comparison stores the specific English word and its assessed relationship, separately from valid translation alternatives. A cognate/false-friend flag alone is insufficient. | Accepted 2026-12-02; precise assessment fields remain to be specified |
| D26 | Use separate Prisma persistence, operation-specific Zod validation and frontend response contracts, sharing domain concepts and enum definitions with explicit validation/mapping. | Accepted 2026-12-02; concrete schemas now being drafted |
| D27 | Expand the song model to include YouTube video ID, title, one or more artist names, grammatical-topic frequencies and selected vocabulary associations. Bring these fields into the current concrete-schema design. Never store lyrics or sentence translations in the database. | Accepted 2026-12-02; revises D21 minimal-record scope, physical fields proposed next |
| D28 | Count repeated passages once when computing song grammar frequencies. Analyze the full song transiently; retain only aggregates. | Accepted 2026-12-02; equality settled by D30; passage boundaries remain open |
| D29 | Keep each grammar topic's occurrence count and its rate per 100 words of non-repeated material. Persist integer counts and the shared counted-word denominator; derive the rate for responses. | Accepted 2026-12-02; zero denominator produces no rate |
| D30 | Treat passages as repetitions when their words match, ignoring capitalization and extra whitespace. Changed wording remains separate; semantic similarity alone cannot merge passages. | Accepted 2026-12-02; passage segmentation remains a technical design detail |
| D31 | Associate each song with an ordered list of reusable artist records. Preserve display order without main/featured roles in this iteration. | Accepted 2026-12-02; draft already supports this structure |
| D32 | Exclude commands/imperative topics from the proposed song-discovery topic catalogue. | User direction 2026-12-02; does not remove imperative forms from dictionary morphology |
| D33 | Include all twelve challenging-grammar families from the curriculum-informed shortlist in song discovery. | Accepted 2026-12-02; specific tracking predicates proposed in the linked catalogue, detector coverage unverified |
| D34 | Adopt the 69-topic tracking breakdown across the twelve accepted families, with per-topic counts/rates and permitted overlap. Keep form recognition distinct from contextual-use interpretation. | Accepted 2026-12-02; detector implementation and validation remain open |
| D35 | A song vocabulary association always links the canonical word and may additionally identify the supported meaning used in the song. If the meaning is uncertain, keep only the word link; all dictionary meanings remain accessible. | Accepted 2026-12-02; existing draft relations support this |
| D36 | Select interesting song vocabulary automatically, with optional owner additions/removals and no mandatory approval before activity readiness. | Accepted 2026-12-02; detailed selection criteria and UI are implementation work |
| D37 | If canonical word identity or POS remains uncertain after analysis, retain that word analysis only temporarily. Do not create a provisional dictionary entry or persistent song-word link; supported sentence translations follow the existing readiness rules. | Accepted 2026-12-02 |
| D38 | Different excerpt lessons may cumulatively cover the song; each lesson remains excerpt-only. Length and selection mechanics remain open. | Accepted 2026-12-02; replaces cumulative-coverage prohibition |
| D39 | Keep supported grammar categories visible independently; hide unresolved categories without fabricating zero/complete counts. | Accepted 2026-12-02; replaces D23 whole-profile hiding |
| D40 | Keep a word visible but non-clickable when its information is not ready; retain ready word clicks and supported categories. | Accepted 2026-12-02; replaces tentative word explanations |
| D41 | A supported English dictionary meaning and known part of speech suffice for word readiness; sentence-specific sense selection and further grammar/enrichment are optional for availability. | Accepted 2026-12-02; refines D40, does not declare all enrichment complete |
| D42 | Isolate word-analysis failures to the affected word when its minimum is unavailable; missing required lesson-wide source/translation/results blocks lesson preparation. | Accepted 2026-12-02; bounded retries and truthful status retained |
| D43 | Prepare catalogue grammar summaries and reusable dictionary information ahead of discovery; prepare excerpts/translations on demand. | Accepted 2026-12-02; job scheduling unselected |
| D44 | Filter catalogue songs first; after song selection, examine lyrics and choose relevant excerpts for the lesson. | Accepted 2026-12-02; selection details and fallback open, UI deferred |
| D18 | Freeze refresh triggers and update/revision-workflow optimization for a later iteration. Preserve the diagram and future requirements; focus current work on initial enrichment, validation, persistence and reuse. | Accepted 2026-12-01 |
| D15 | Use programmatic classification first; AI uses original sentence context for gaps/ambiguity. Both producers map to enums. Replace the separate AI grammar-generation pass once required responsibilities are covered; populate supported forms programmatically. | Accepted 2026-12-01; [decision and implementation backlog](decisions/classification-first-enrichment.md) |
| D16 | Deliver both literal and natural sentence translations, retained only in permitted process/activity memory, not durable storage. Existing explicitly selected source-excerpt cache permission does not extend to sentence translations. | Confirmed 2026-12-01 |
| D13 | Standard processing of a word from learning material includes its original containing sentence and target occurrence. Any AI word analysis/enrichment receives that context alongside available canonical candidates. Persist independent lexical results, not the sentence or contextual occurrence. | Accepted 2026-12-01; [authoritative process and retention boundary](decisions/contextual-word-processing.md) |
| D09 | Do not ask AI to generate expressions for individual dictionary words. Dictionary definitions/examples remain excluded under D02. | Accepted 2026-12-01 |
| D10 | Retain the expression-entry/component proposal for a later iteration. Expression generation, detection, matching and persistent expression/component records are outside the current iteration. | Accepted 2026-12-01 |
| D07 | Separate DictionaryEntry, Sense, WrittenForm, FormAnalysis and MorphologyRevision as the conceptual model. Exact fields, constraints and Prisma representation remain to be designed. | Accepted 2026-12-01 |
| D05 | Enrich/store canonical lexical entries while preserving original forms and analyses; prefer free programmatic morphology. The initial programmatic-before-AI ordering is refined by D13/D15: contextual AI may resolve candidates before form population. | Accepted 2026-12-01; ordering refined by D15 |

The D02 choice replaces the earlier recommendation to add definitions and examples. Grammar, regional usage, register and cognate information remain separately modeled metadata under the existing requirements. This decision concerns dictionary senses; it does not remove the separately agreed sentence learning insights. Translation-language expansion has not been agreed.

## Piece 2: grammatical alternatives (proposal)

A form may have several valid analyses even for the same dictionary entry. Represent each combination together so independent lists of tense/person/mood do not accidentally imply invalid combinations. The diagram illustrates a proposed structure, not an implemented conjugation generator or a chosen storage format.

```mermaid
flowchart TD
    F["Written form<br/>hablamos"] --> A["Analysis A<br/>present indicative<br/>first person plural"]
    F --> B["Analysis B<br/>preterite indicative<br/>first person plural"]
    A --> E["Dictionary entry<br/>hablar"]
    B --> E
    E --> S["Shared sense<br/>to speak / to talk"]
```

Keep dictionary-wide possibilities distinct from the interpretation selected in a particular temporary activity. Do not duplicate the shared meaning for each grammatical analysis. The same-form multiple-entry case (`fui` → `ser` or `ir`) must also remain representable; exact entry identity is still to be specified.

## Piece 2 refinement: morphology tools and canonical entries

User proposal on 2026-12-01: use a conjugator/library to obtain verb forms and identify forms such as `hablemos` through an infinitive entry. Extend the design to adjectives and other parts of speech. This reframes D03: deterministic generation may make broader form coverage practical without repeating AI enrichment. The subsequent D03/D06 decision selects local database storage and all supported forms when an entry is added; the tool and exact schema remain open.

Accepted direction: canonical entries contain meanings; locally stored form mappings connect written forms to entries and grammar. An analyzer supplies and refreshes these mappings. Thus `hablar` is the full dictionary entry, while `hablemos` is lookup data rather than a separately enriched meaning list. This refines D01's implementation while preserving its accepted shared-meaning behavior.

```mermaid
flowchart TD
    G["Morphology library<br/>generation and analysis"] --> I["Form lookup<br/>surface → entry + grammar"]
    F["Observed form<br/>hablemos"] --> I
    I --> E["Canonical entry<br/>hablar"]
    E --> S["Shared senses<br/>English translations"]
```

Generation (lemma → forms) and analysis (form → candidate lemmas/features) are distinct capabilities. A conjugator can seed a reverse lookup for known verbs; recognizing unseen lemmas still needs an analyzer or validated fallback. Allow several mappings for ambiguous forms and record tool provenance/version. D06 requires persisted local form/grammar records. A bundled lexicon or local service may supply them but does not replace that persistence requirement. Exact tables and native-tag mapping remain to be designed.

Inflection and derivation are different relationships: `rápidas` can reuse adjective `rápido` meanings; adverb `rápidamente` should have a separate entry linked by derivation. Noun plurals can use the same form-analysis pattern. Adverbs are generally invariable rather than having verb-like paradigms. This follows the existing distinction between inflections and derivations; [tool research](../research/spanish-morphology-tools.md) records primary evidence and candidate libraries.

## Questions awaiting answers

| ID | Question | Recommendation | Status |
| --- | --- | --- | --- |
| D17 | How much accepted revision history should a future refresh workflow retain? | Earlier proposal retained for later discussion; no retention policy selected. | Deferred under D18 |
| D04 | How should derived and pronominal words retain separate lexical identities within the accepted general entry/form model? | D19 covers predictable diminutives; D20 accepts distinct pronominal meanings. Use lexical evidence plus context, not automatic stripping of `se`. | Other derivation rules and identification contract remain open |
| D14 | How should adjective/participle alternatives be represented? | Keep reusable coherent lexical/form alternatives in the dictionary. Separate compound-group output is excluded from this iteration under D24. | Word-analysis fields remain proposed; group contract deferred |
| D08 | In a future iteration, should expression recognition allow intervening words or only adjacent components? | Consider controlled gaps and inflected components separately from word morphology. | Deferred under D10; no current decision needed |

D03 now requires all supported forms when adding an entry. The unresolved questions concern lexical identity, tool choice and representation, not whether to persist forms. D23 settles the learner-facing treatment of unresolved grammar; the next discussion is how the accepted domain maps to operation/output contracts; existing preparation requirements remain in force. Expressions and refresh/revision workflows are deferred under D10/D18.

## Canonical reuse and contextual classification

D05 records canonical reuse, not an implementation change. Accepted D15 requires programmatic lemma/POS/feature lookup first, with contextual AI helping resolve missing or ambiguous candidates before further form population. No blanket AI classification is required for tool-covered words. See the [authoritative revised flow](decisions/classification-first-enrichment.md). A resolved lemma with relevant lexical identity (including part of speech) is the unit of reusable AI dictionary enrichment. **D13 refines the input:** word analysis/enrichment carries the original word, its containing sentence and target occurrence alongside the lemma/candidates. The lemma is the reuse/storage identity, not the entire AI input. Check existing accepted enrichment first: discovering `hablamos` after `hablemos` should reuse `hablar`, unless an explicit refresh or missing enrichment requires work. Reuse does not select a sentence-specific sense merely from spelling. This does not replace original sentence text with infinitives in contextual translation or learning insights.

Ambiguous output remains a set of candidates: `fui` can identify `ser` and `ir`; `hablemos` has more than one grammatical use. Candidate ambiguity, unsupported input and tool failure need distinct outcomes. Do not pick the first result or create a lemma from an unvalidated generator guess. Exact contextual selection/fallback behavior remains open. Pronominal and derived lexical identities still need discussion; stripping `se` must not automatically merge distinct meanings.

Accepted D06 persistence boundary; field/table details below are proposed:

| Logical data | Contents | Reuse |
| --- | --- | --- |
| Canonical entry | Lemma, language, lexical identity/POS, shared senses and accepted usage enrichments | Once across its forms |
| Form analysis | Written form, entry reference, coherent mood/tense/person/number/gender and other applicable features | Lookup by observed spelling; multiple analyses allowed |
| Provenance/revision | Source, engine/dataset version, regional settings where relevant, import/check time, validation state | Trace corrections and targeted refresh |
| Temporary context | Original sentence and selected interpretation | Existing activity retention rules; not dictionary provenance |

“Everything associated” means supported, useful, normalized information we accept, not an assertion that one tool knows every form/meaning. Import/generate the full supported form set when adding the canonical entry. Compound forms, clitics and negative commands need explicit representation; do not silently flatten them into single-word records or omit them to claim completeness. Do not create AI sense records for every generated form. The source/version and supported scope define completeness, not a claim to know every Spanish variant.

Sources fill missing grammar or refresh a version; normal dictionary reads should use local accepted records. A local dataset can provide broader discovery without pre-enriching all its lemmas with AI. Dictionary metadata such as sense-specific usage/cognates still requires its own enrichment process. [Executed research](../research/spanish-morphology-tools.md) found regional gaps and source disagreements, so neither “successful tool response” nor “nonempty grammar” proves completeness.

```mermaid
flowchart TD
    F["Original sentence + target occurrences"] --> L["Local dictionary and programmatic analysis"]
    L --> N["Enum-backed lexical candidates"]
    N -->|"covered"| V["Validate reusable lexical facts"]
    N -->|"gap or ambiguity"| A["Contextual AI help<br/>alongside sentence translation"]
    A -->|"supported"| V
    A -->|"unresolved"| U["Preserve explicit uncertainty"]
    V --> M["Programmatic grammar and supported forms"]
    M --> E["Complete remaining required enrichment"]
    E --> S["Publish independent dictionary data"]
```

This diagram reflects the accepted D15 dictionary flow, not implemented behavior. Sentence translation remains required even when all word classifications come from tools; the dictionary diagram does not omit that activity responsibility. The separate AI grammar pass will be replaced only after its required responsibilities are accounted for. The [backlog task](../tasks/classification-first-enrichment.md) records implementation work; no prompts, AI configuration or provider calls are changed during this documentation workshop.

## Database impact of D03/D06

Accepted on 2026-12-01: adding a word now includes locally persisting its grammar and all supported forms. The morphology provider will be selected later. The user accepted the following conceptual separation in D07. Field types and constraints remain illustrative; this is not a Prisma migration.

```mermaid
erDiagram
    DictionaryEntry ||--o{ Sense : has
    DictionaryEntry ||--o{ FormAnalysis : supports
    WrittenForm ||--o{ FormAnalysis : has
    MorphologyRevision ||--o{ FormAnalysis : supplies
    DictionaryEntry ||--o{ MorphologyRevision : records
    DictionaryEntry {
        string id
        string lemma
        string partOfSpeech
        json lexicalGrammar
    }
    Sense {
        string id
        string entryId
        json englishTranslations
    }
    WrittenForm {
        string id
        string language
        string spelling
    }
    FormAnalysis {
        string id
        string entryId
        string formId
        string morphologyRevisionId
        json grammaticalFeatures
    }
    MorphologyRevision {
        string id
        string entryId
        json sourceVersions
        string coverageStatus
        datetime importedAt
    }
```

Logical names and JSON fields illustrate responsibilities; they are not final Prisma types or enum choices. Zero-or-more cardinalities allow an entry while enrichment is pending; they do not declare a partially populated entry ready.

- **DictionaryEntry:** shared lexical identity and entry-level grammar, such as part of speech and stable lexical properties. One entry for `hablar`; its senses are reused by all inflections. Language/identity uniqueness still needs explicit rules.
- **WrittenForm:** indexed spelling and language for lookup, including the canonical form where supported. A spelling can serve several entries, such as `fui` for `ser` and `ir`. Preserve accents; do not globally equate distinct accented forms.
- **FormAnalysis:** the relationship between a written form and an entry, with one coherent feature bundle. `hablemos` may have separate subjunctive and imperative analyses; `hablamos` may have present and preterite analyses. This is where inflection-specific grammar lives, rather than on every sense.
- **MorphologyRevision:** proposed per-entry import/generation revision, recording source identities/versions, regional configuration, supported scope, completion/failure state and validation evidence. Repeated imports must not duplicate the active analyses. If several tools contribute, retain analysis-level evidence linking to the relevant source; the physical provenance structure remains open.
- **Sense:** shared English translations and separately modeled meaning-specific usage; no definition or example fields. The compact diagram omits previously discussed usage, feedback, expression and catalogue entities for readability.

When `hablemos` introduces an unknown entry, first resolve its candidate lexical identity. For accepted `hablar`, collect all supported grammar/forms and reusable semantic enrichment. Validate before publishing the ready revision; exact transaction/revision mechanics remain a later design choice. A partial or failed import must remain visible as incomplete and must not satisfy readiness merely because some forms exist. Subsequent `hablamos`/`hablé` lookups reuse stored mappings and the same shared senses, without a new per-form AI enrichment or ordinary third-party request.

Recommended indexes are written-form language/spelling and form-analysis entry/form references. Candidate integrity rules must keep an analysis's entry consistent with its morphology revision and prevent duplicate feature bundles within the same revision. JSON may hold variable grammatical features, while identity and relationships remain relational. Representation of compound forms and safe initial publication still need design. Detailed refresh/rollback workflow is deferred under D18; source/version and completeness metadata remain useful now. Local here means application-owned persistence, not browser localStorage.

## Accepted refinement: spelling variants

D12 accepted 2026-12-02: confirmed spelling variants share an entry and applicable meanings; preserve both searchable spellings and the original activity text. This accepts the relationship policy, not the linguistic verification of every example. The user's `saoko`/`saoco` example exposes a relationship beyond inflection. A spelling variant (*variante gráfica*) can point to another written form while preserving what the learner actually sees. A deliberate artistic spelling is not automatically a typo. [Research and evidence limits](../research/spelling-variants.md) distinguish the general concept from verification of this particular pair.

```mermaid
flowchart TD
    O["Observed written form<br/>saoko"] -->|"spelling variant, if verified"| T["Target written form<br/>saoco"]
    T --> A["Existing form analysis"]
    A --> E["Canonical dictionary entry<br/>saoco"]
    E --> S["Shared senses<br/>context determines interpretation"]
```

Proposed addition: SpellingVariant links a source WrittenForm to a target WrittenForm with relation type, candidate/accepted state, provenance and any supported usage restrictions. Concrete names/fields remain open. The target still resolves through FormAnalysis, preserving ambiguity and grammar rather than bypassing the existing model. An accepted mapping does not make every target sense applicable to every use of the variant. A later mapping contract may need sense-specific restrictions; do not merge all meanings merely because spellings are linked.

Resolve exact forms first; supplement with accepted variant links, then tool-supplied candidates if available. Similar spelling or sound alone does not confirm equivalence. Prevent cyclic alias traversal and retain distinct candidate targets rather than selecting the first. Unsupported words remain unresolved; they are not fabricated canonical entries or automatically corrected source text. Names/titles remain distinguishable from dictionary-word uses. The inspected morphology tools have not been verified for this pair, so no no-token fallback is promised.

Store accepted reusable spelling relations independently of lyric occurrences; retain original text only within the permitted activity boundary. Canonical semantic enrichment can reuse the resolved entry without creating separate meaning lists for verified variants. No prompt, provider call, source-text mutation or expression extraction is introduced by this design proposal. Detection/source selection and acceptance checks remain open.

### Dropped sounds and diminutive derivation

The user's further examples require typed analyses rather than one universal spelling-alias mechanism. Plausible analyses, subject to sentence context: `apretao` can reflect `apretado` with intervocalic /d/ loss; `apretadito` is an appreciative/diminutive formation based on `apretado`; `apretaito` can combine the appreciative formation with /d/ loss. These are not claims of verified tool coverage or a single meaning in every context. The [research note](../research/spelling-variants.md) records primary linguistic sources.

Preserve the derivational feature/relationship separately from phonetic-spelling variation. Do not remove the diminutive nuance or automatically assign every form to infinitive `apretar`: adjective and verbal-participle interpretations need context. Exact storage of productive derivation versus a lexicalized entry remains D04; no new table choice is silently accepted here.

Under accepted D13, use a temporary word-processing input/result contract carrying original form, sentence, occurrence identifier, candidate links and contextual interpretation. It is not a Prisma sentence/occurrence table. Only validated reusable forms, grammar and lexical relations are candidates for persistent storage. The complete standard flow and its saved diagram are in the [contextual word-processing decision](decisions/contextual-word-processing.md).

## Accepted refinement: predictable diminutives and lexical identity

D19 was accepted on 2026-12-01 and settles this part of D04. For a predictable diminutive that retains the base lexical category and meaning, store its written form, applicable grammar and an explicit formation analysis linked to the base entry/senses. Preserve the diminutive information without requesting a duplicate full meaning inventory solely because the spelling changed. This is an accepted storage/reuse policy, not a claim that diminutives are ordinary inflections; concrete schema fields remain to be designed.

The diagram illustrates an adjective analysis only, once supported by context and validation:

```mermaid
flowchart TD
    F["Written form<br/>apretadito"] --> D["Formation analysis<br/>DIMINUTIVE"]
    D --> B["Base dictionary entry<br/>apretado · adjective"]
    B --> S["Applicable shared senses<br/>English translations"]
```

Keep formation type separate from gender/number, spelling variation and the current sentence's interpretation. The reusable record can identify diminutive formation; whether a particular use emphasizes, softens or adds affection belongs to contextual analysis unless independently established as lexical usage. Do not blindly inherit every base sense, region, register or English comparison: preserve any applicable-sense restriction and separately assessed metadata.

If a diminutive has an established lexical meaning that cannot be handled by composing the base meaning and formation, give it a distinct canonical entry linked to its base. A word with both productive and lexicalized uses may need both analyses. This decision does not merge different parts of speech, force pronominal verbs into their non-pronominal entries, or resolve every other derivation in D04. Exact formation-record fields, sense links and publication rules remain open.

`apretaito` would additionally require a supported phonetic/spelling relation to `apretadito`; keep that separate from DIMINUTIVE. The observed analyzer missed both forms, so tool-first processing may need contextual AI help. An unsupported guess must remain a candidate. No new lexical relationship or dictionary data is being published by this illustrative diagram, and no promise is made that the selected tool can enumerate every productive diminutive.

The accepted outcome is one reusable base meaning inventory with searchable derived forms and explicit derivational information where composition suffices. The learner's contextual translation must still preserve the nuance; reusing base senses must not make `apretadito` and `apretado` indistinguishable in the activity.

## Proposed refinement: lexical alternatives and grammatical groups

D24 clarification (2026-12-02): the user needs whole-sentence translations for display, not a separate grammatical-group output. Retain the compound diagram below only as a future/internal analysis illustration for D21 counting, not a current API/frontend requirement. The user's `apretado` and `he pensado en ti` questions distinguish lexical identity, word morphology and sentence-level construction. [Primary-source research](../research/participles-compound-tenses.md) supports the grammatical distinctions; concrete structures remain proposed D14.

For `apretado`, preserve both a participle analysis of verb entry `apretar` and an adjective analysis linked to an adjective entry `apretado` with its own senses. Sentence context selects an interpretation; do not permanently assign a spelling one part of speech or flatten the adjective meanings into the verb. Illustrative authored contrasts: `He apretado el botón` uses the verbal participle; `Tenemos un horario muy apretado` uses the adjective. Some participial uses are less clear-cut, so allow unresolved alternatives rather than hard-code a universal neighboring-word rule. Exact entry identity and derivational links remain D04/D14.

For the user's grammatical illustration, tokenize `he | pensado | en | ti` while linking the first two occurrences into a compound-tense analysis:

```mermaid
flowchart TD
    H["he<br/>haber: present indicative<br/>first person singular"] -->|"auxiliary"| G["he pensado<br/>pensar: pretérito perfecto compuesto<br/>first person singular"]
    P["pensado<br/>pensar: participle"] -->|"main verb"| G
```

This illustrates a temporary construction, not a new dictionary entry or stored lyric occurrence. `he` is present at the token level; the complete construction has compound-perfect tense. `pensado` alone does not carry finite person or that compound tense. Do not attach a context-specific tense or subject gender to its global form record. Within a `haber` compound tense, the participle does not agree with the subject.

Workshop topic 2 of 4: propose separate grammar dimensions with closed enum values where categorical: part of speech, verb form, mood, tense, person, number and applicable gender. Keep coherent alternative analyses separate; do not flatten all candidate features into one contradictory record. Features that do not apply are distinct from unknown features. A participle has a verb-form classification, not its own finite person; adjective alternatives remain separate analyses. Physical fields and exact enum vocabulary are not yet accepted.

Current scope retains reusable word-form grammar and whole-sentence literal/natural translations. No group IDs, component-role payloads, group explanations, group-click interactions or extra group-analysis AI request are required. D39/D40 now govern category availability and individual word clicks, superseding D23.

Earlier proposal retained for future consideration only: a compound recognizer could use internal occurrence IDs, auxiliary/main-verb roles and construction features to count compound tenses once. D21 does not require any particular group object or expose it to learners. Parser choice, overlap/discontinuity handling and internal representation should be considered only when that feature is resumed.

Dictionary persistence retains independent lexical entries (`haber`, `pensar`, and `apretado` where lexically appropriate), forms and validated grammar. D03 can also retain independently generated supported compound paradigm forms under the main verb with explicit structure; it does not authorize saving actual sentence groups, source positions or reconstructable ordered word lists. Temporary grouping here handles grammatical constructions and does not reintroduce the deferred persistent idiom/expression feature. No new generic grammar-rule database or additional AI call is required by the proposal; implementation strategy remains to be selected.

## Current piece: meanings, usage and English comparisons

D25 accepted 2026-12-02: each English comparison includes its English word and assessment, independently of the valid translation list. The existing [dictionary requirements](dictionary-evolution.md#regional-usage) already put regional/register information and meaning-dependent cognate/false-friend labels on senses. This diagram proposes the record structure; it does not add definition/example fields, expression extraction or new AI calls.

```mermaid
flowchart TD
    E["Canonical word entry"] -->|"one or more"| S["Sense<br/>one distinct meaning"]
    S --> T["English translation alternatives"]
    S --> U["Usage records<br/>geographic scope + register"]
    S --> C["English comparisons<br/>English word + cognate / false-friend assessment"]
```

| Proposed record | Responsibility |
| --- | --- |
| Sense | Stable identity for one meaning belonging to the canonical word; shared across its supported inflections |
| Translation alternatives | English equivalents of that meaning; separate alternatives rather than a concatenated display string |
| SenseUsage | A coherent usage claim with geographic scope and applicable register labels, such as informal or slang; one sense may have multiple claims |
| EnglishComparison | A particular English comparison term linked to the Spanish sense and its assessed relationship; not a single entry-wide boolean |

Keep geography and register as distinct fields in the same usage claim where they depend on each other. Independent lists must not accidentally imply that every register applies in every listed region. Permit unspecified geography and unspecified register separately. Absence of a geographic restriction is not evidence of universal use; absence of a slang claim is not proof a completed check found none. Enrichment status and accepted evidence remain separate from the claims themselves.

Accepted D11 on 2026-12-01: geographic identities must support both countries and broader areas. Multiple area records may apply to one sense. Exact vocabulary, hierarchy, overlapping scopes, exclusions and query behavior remain schema decisions; do not infer country coverage from a broad label without an explicit policy.

An English comparison term may differ from all valid translations, especially when warning about a misleading resemblance. Do not force it to reference a valid translation row. Cognate and false-friend assessments need separate semantics rather than an unexplained mutually exclusive enum; the exact assessment contract remains open. Supported, rejected, unresolved and not-yet-checked results must remain distinguishable without presenting AI confidence as proof. Link accepted usage/comparison data to its source or enrichment revision when that lifecycle is designed.

No definition, example sentence or generic expression list is stored by this proposal. The sentence-level insight flow remains a separate activity contract. Morphology tools supply word forms and grammar; this diagram does not claim they supply reliable semantic usage or English comparisons. Existing AI-enrichment responsibilities are being modeled, not changed or invoked.

## Future iteration: enrichment updates and revision history

**Frozen for later under D18.** The user explicitly deferred optimizing this workflow. Keep this diagram and earlier [quality requirements](dictionary-evolution.md#enrichment-triggers-and-future-owner-feedback) as future direction, not requirements to implement refresh controls, scheduling, feedback-driven updates or rollback/history policy in this iteration. D17 is deferred; no answer is needed now. Initial enrichment validation and reuse remain current requirements.

```mermaid
flowchart TD
    C["Current accepted version"] --> R["Refresh selected enrichment"]
    R --> N["Candidate update"]
    N --> V{"Automatic checks pass?"}
    V -->|"yes"| P["Publish new accepted version<br/>retain previous version"]
    V -->|"no"| K["Keep current accepted version<br/>record failure and allow retry"]
    P --> H["Revision history<br/>restore an earlier compatible version"]
```

The current accepted version remains usable during a refresh and after a failed update. First-time enrichment has no accepted version to fall back to: it stays pending/incomplete until readiness conditions are met, or is handled explicitly as an uncertain item under the agreed policy. A failed request is never presented as confirmed uncertainty or successful enrichment.

Select only the requested categories (for example grammar, senses or usage), then validate affected references together before publication. A grammar refresh should not regenerate meanings unnecessarily. Retain source/model/tool versions, category coverage, validation status and sanitized failure details, never source sentences, raw lyric-bearing prompts/responses or sentence translations. Shape checks and enum membership do not establish linguistic accuracy; quality evidence remains a separate concern.

The exact schema may use immutable category revisions plus an accepted entry revision that references a consistent set. The already accepted MorphologyRevision concept fits grammar provenance. Related sense/usage revisions must remain compatible when meanings split, merge or are removed; rollback must not create dangling or mismatched references. Do not run AI/network calls inside a database transaction. Exact transaction boundaries and rollback mechanics remain pending implementation design.

Earlier D17 recommendation retained for future discussion: preserve all accepted revisions initially. This is not a decision to keep every rejected payload or request transcript. No pruning job or retention limit is selected. Finalize history retention when this future workflow is resumed; it does not block current initial-enrichment design. No migration is introduced by this diagram.

## Future iteration: expressions and their component words

**Deferred under D10.** The user agrees this is a useful future direction, explicitly outside the current iteration. The diagram is retained for that later work and must not be included in the current Prisma/AI/frontend implementation scope.

Previously recorded long-term product behavior: expressions have their own dictionary entries and senses, link to individual words, and reuse the canonical expression across inflected variants. See [expression requirements](dictionary-evolution.md#expressions-linked-to-individual-words). D02 also applies here: store translation alternatives without definitions/examples. The schema below is a future proposal; recognition of intervening words is the deferred D08 choice.

```mermaid
flowchart TD
    E["Expression entry<br/>echar de menos"] --> S["Own sense<br/>to miss"]
    E --> C["Ordered component links<br/>1: echar · 2: de · 3: menos"]
    C --> W1["Word entry<br/>echar"]
    C --> W2["Word entry<br/>de"]
    C --> W3["Word entry<br/>menos"]
    W1 --> F["Stored word forms<br/>echo, echamos, ..."]
```

Future addition only: give DictionaryEntry a word/expression kind and introduce ExpressionComponent records with an expression-entry reference, component-word reference and canonical position. These are links to existing word entries, not copies of their meanings or conjugations. Each expression keeps its own senses and sense-specific usage. Component ordering describes an independent lexical expression, not the occurrence order of words in a song. Repeated components need distinct positions; a simple unordered many-to-many link is insufficient.

Component links alone do not define recognition. A future matching contract must distinguish fixed spelling from permitted inflections and, if D08 is accepted, controlled intervening slots. `echo de menos` and `echamos de menos` resolve to the same canonical expression using the stored forms of `echar`. `echar mucho de menos` illustrates the additional gap behavior being proposed. Do not treat every inflection of every component as a valid expression variant or materialize every possible phrase combination. D03's supported-form storage remains required for the individual words; expression matching needs its own representation.

In that future iteration, the activity could highlight the matched words and allow opening either the expression or its components. Context-specific matches/spans stay within the existing activity retention boundary. Canonical expression records contain no copied lyric sentence. Ambiguous matches and lexical variants must retain validation evidence; a match is not proof of the contextual sense. Exact matching fields, whether distinct phrase variants need separate records, and expression revision mechanics remain open.

### Expression acquisition remains future work

The storage diagram does not establish a source of expression records. No independent expression lexicon or extraction contract has been selected. D09 rules out generating an expression list for each dictionary word. Current sentence insight output is free-form explanatory text, not validated canonical expression records; it cannot be treated as an implemented expression importer. Existing insights may discuss idioms under their existing activity retention boundary without creating persistent expression records. No sentence storage or new expression AI step is introduced by this proposal.

The current iteration covers canonical word entries, shared senses, local grammar and supported word forms, meaning-specific usage, and the remaining agreed lifecycle/catalogue contracts. The next active design piece is mapping accepted domain and availability rules into operation/output contracts; expression-specific tables, recognition rules and acquisition remain deferred.

## Pronominal identity and accent-sensitive lookup

Clarified 2026-12-01 and accepted 2026-12-02. D20 accepts the identity and identification direction, not an implemented recognizer. Identification follows D15: obtain morphological candidates, consult accepted lexical entries and pronominal usage information, then resolve the occurrence using its sentence. Contextual AI assists gaps or unresolved alternatives; uncertainty stays explicit. Recognizing `ir` plus a clitic does not alone establish the lexical meaning of `irse`. Sentence context can identify the pronominal use in `me voy` without requiring a separate group object in the output (D24). Productive reflexive use, such as washing oneself, does not automatically create a new dictionary entry. Reflexive and pronominal are distinct classifications.

Accepted lookup invariant D22: preserve accents in written-form identity and exact matching. `se` and `sé` are distinct forms; `sé` can map to `saber` (present indicative, first-person singular) or `ser` (affirmative imperative, second-person singular). Sentence context selects the occurrence interpretation. Accent-insensitive search may suggest alternatives but must not merge entries or silently correct missing accents. The different uses of unaccented `se` also need context; its presence alone does not establish reflexivity. Sources and evidence limits: [pronominal forms and accents](../research/pronominal-forms-and-accents.md).

## Minimal song reference and future grammar discovery

D21 records the earlier minimal catalogue reference and discovery feature. D27 (2026-12-02) expands the current schema-design scope to title, artists, grammatical-topic frequencies and selected vocabulary associations; the video-ID-only record is no longer the complete intended song model. A YouTube video ID identifies the selected video; lyric-source matching and synchronization still require validation during preparation. The ID alone is not evidence of the correct lyric match. Whether reliable repeatable pairing ultimately needs an additional source identifier remains open.

The user explicitly selected **full-song temporary analysis** for grammatical-topic counts. Only aggregate results would persist. This does not expand which excerpts learners may see or cache, authorize an ordered occurrence index, or reopen expression detection. Sentence text, timestamps, token positions and contextual token/group records remain temporary.

Proposed future conceptual relationships (not finalized Prisma fields):

```mermaid
flowchart TD
    S["Song<br/>YouTube video ID"] -. "future" .-> V["Selected vocabulary links<br/>entry or specific sense"]
    S -. "future" .-> P["Grammar profile<br/>full-song scope and analysis coverage"]
    P --> C["Topic counts<br/>topic + number of occurrences"]
    C --> T["Grammar topic<br/>mood / tense / construction criteria"]
```

The user accepted the counting principles below on 2026-12-02. Exact fields, metrics and repetition policy remain open; no implementation is authorized by this acceptance.

- Topics can combine criteria: present subjunctive, indicative pluperfect, or reflexive preterite. Use enum-backed grammatical dimensions; illustrative labels are not final enum names. Counts for separate dimensions cannot establish their intersection.
- Count matching verbal occurrences/groups after contextual analysis. A compound such as `había pensado` contributes one pluperfect occurrence, not one per component. D28 now requires repeated passages to count once; D30 settles equality; exact segmentation remains open.
- A group may match multiple topics. Counts therefore need not sum to the total number of verbal groups. Deduplicate within each topic/group pair while the groups are still in memory.
- Keep aggregate analysis coverage, unresolved counts and an appropriate denominator alongside counts so a partial analysis is not presented as complete, and a longer song does not automatically rank as denser. D29 selects occurrence counts and a rate per 100 retained words; minimum counts, thresholds and exact source/version fields remain open.
- Selected `saoco` links can target the canonical entry or a particular accepted sense. These are unordered discovery associations, not a complete occurrence list or lyric reconstruction. Actual song/meaning associations still require evidence; none are asserted here.

The future computation would inspect temporary contextual analyses and aggregate them; it must not infer actual usage from every possible dictionary analysis of a form. No new AI calls, prompts, parser, processing trigger or scheduled refresh is selected by this proposal. D27 brings these relationships into the current concrete schema design. Implementing discovery analysis or changing AI calls remains separate work.

## Accepted behavior: unresolved grammar

D39/D40 supersede D23 after the 2026-12-02 product review. A completed unresolved category does not hide the song’s supported categories. A word whose information is not ready remains visible but non-clickable; ready words remain usable. D41 defines the word minimum as a supported English dictionary meaning and known POS; no contextual sense selection or detailed grammar is required for availability. D42 isolates word failures. Required translations and insight analysis retain their lesson-level readiness rules. See [core product intent](product-intent.md).

Keep uncertainty explicit internally. Missing or withheld topic counts are not zero; a partially known count must not be presented as complete. Supported categories require their own evidence and coverage. Provider failures remain distinct from completed uncertainty. D42 isolates word failures while required lesson-wide results retain the retry/readiness policy. Current drafts now store per-topic status and derive independent availability; runtime enforcement remains future work.

The [concrete contracts](concrete-data-schema.md#availability-and-preparation-contracts) now specify this distinction and its status fields. Runtime adapters and prompt integration remain future work.

## Final workshop review: model and data contracts

Topic 4 of 4, presented 2026-12-02. This consolidates the accepted concepts; the diagram is a conceptual overview, not a claim of finalized Prisma tables, cardinalities or field types. The contract separation was accepted as D26 on 2026-12-02. Concrete field/schema drafting is now authorized; no migration or runtime integration is implied.

```mermaid
flowchart TD
    F["Written forms"] --> A["Form analyses and grammar"]
    A --> E["Canonical dictionary entries"]
    V["Confirmed spelling-variant links"] --> F
    R["Diminutive and related-entry links"] --> E
    P["Morphology sources and coverage"] --> A
    E --> S["Individual meanings"]
    S --> T["English translations"]
    S --> U["Regional usage and register"]
    S --> C["English comparison words and assessments"]
```

The relationship box summarizes existing distinctions rather than introducing one universal relation table: spelling links connect written forms, productive diminutives retain explicit formation information and applicable base meanings, and distinct derived/pronominal lexical identities remain separately addressable. Formation records also identify the observed written form. Multiple coherent form analyses and meanings remain supported. D12/D19/D20/D22 govern reuse and spelling identity.

D27 expands the song catalogue beyond D21's minimal video ID: include title, artists, vocabulary/sense associations and aggregate grammar profiles in the current schema design. The earlier diagram remains as design history; exact records are to be drafted next. No source-sentence table, persistent contextual occurrence index, or current group-output object is introduced. Whole-sentence literal/natural translations remain temporary; the existing owner-selected source-excerpt browser-cache exception is unchanged. The original D23 whole-profile hiding rule is superseded by D39/D40; D24 still excludes a separate grammatical-group output and the owner reaffirmed individual-word display on 2026-12-02. Definitions, examples, per-word expression generation and refresh-workflow optimization remain outside the agreed current scope.

Accepted contract decision D26: use the same domain concepts and shared enum definitions across three purpose-specific shapes, with explicit validation/mapping between them:

| Contract | Responsibility | Boundary |
| --- | --- | --- |
| Prisma persistence model | Store reusable dictionary entries, forms, coherent analyses, meanings, usage, comparisons and source/coverage evidence | Application assigns database identities and controls publication; AI does not return a whole database record |
| Operation-specific Zod schemas | Validate programmatic analyses and the particular enrichment requested from AI; validate temporary sentence outputs separately | Requested fields only, coherent analyses, known references and coverage checks; shape validation is not linguistic proof |
| Frontend response types | Present the assembled dictionary information and temporary sentence translations/learning results | Expose what the screen needs, apply grammar availability rules, omit internal import/publication metadata |

For example, an operation enriching meanings could return English alternatives and supported meaning-level metadata, without database timestamps or all conjugations. A morphology adapter can supply form analyses under the same grammar vocabulary. The application validates and assembles these into persistent records and frontend results. D26 accepts this contract separation; concrete schemas are being drafted without changing current prompts or AI calls.

After this review, draft exact schema fields, enum definitions, constraints and mappings against these boundaries. Unselected morphology tools, physical representation choices, source/coverage checks and browser excerpt-cache policy remain explicit implementation or later product work; the workshop does not claim these are resolved. Do not mark the design task complete merely because the conceptual review is presented.

## Concrete schema drafts

D33 accepts all twelve families in the [grammar tracking catalogue](song-grammar-topics.md). Its 69 accepted specific topics distinguish form counts from contextual uses and retain the requested reflexive-preterite intersection. This is a design catalogue, not implemented detection.

The [combined concrete schema](concrete-data-schema.md) now defines dictionary and song fields, Prisma relationships, strict Zod operation/write contracts and inferred frontend response types. The [song schema note](song-schema.md) covers D27–D36 in detail. All artifacts remain isolated from application code. The workshop baseline was completed; the later [product review](product-intent.md) changes grammar availability and excerpt scope. Contract revision is complete at the isolated design level; provider adapters, recognizers, migrations and runtime enforcement remain future work.

## Saved diagram inventory

The [database design atlas](../../docs/design/database/README.md) is now the canonical current diagram set: all 23 named models and read/write interaction flows. Earlier charts below remain workshop history, including deferred proposals. D37 resolves uncertain identity without provisional dictionary storage.

All workshop diagrams are stored as Mermaid source in version-controlled Markdown. Status distinguishes accepted behavior from proposed schema details; expression diagrams are deliberately retained as future scope.

| Diagram | Location and status |
| --- | --- |
| Consolidated model | [Final workshop review](#final-workshop-review-model-and-data-contracts); accepted concepts consolidated; D26 contract separation accepted |
| Concrete dictionary relationships and contract flow | [Combined schema diagrams](concrete-data-schema.md); concrete design, not deployed |
| Concrete song relationships | [Song schema draft](song-schema.md#structure); D27–D31 requirements accepted, physical fields proposed |
| Shared forms and meanings | [Piece 1](#piece-1-shared-meanings-and-written-forms); accepted concepts |
| Multiple grammatical analyses | [Piece 2](#piece-2-grammatical-alternatives-proposal); accepted ambiguity requirement, detailed structure illustrative |
| Canonical entries and morphology lookup | [Morphology refinement](#piece-2-refinement-morphology-tools-and-canonical-entries); accepted behavior |
| Tool-first processing | [Canonical reuse](#canonical-reuse-and-contextual-classification) and [D15 flow](decisions/classification-first-enrichment.md#accepted-processing-flow); accepted routing |
| Core relational model | [Database impact](#database-impact-of-d03d06); accepted conceptual separation, fields illustrative |
| Spelling variants | [Variant refinement](#accepted-refinement-spelling-variants); D12 behavior accepted, detailed relation fields proposed |
| Predictable diminutives | [Diminutive identity rule](#accepted-refinement-predictable-diminutives-and-lexical-identity); D19 accepted, physical schema pending |
| Compound verbal groups | [Lexical alternatives and groups](#proposed-refinement-lexical-alternatives-and-grammatical-groups); retained for future/internal recognition under D24, not current output |
| Meaning-specific metadata | [Meanings and usage](#current-piece-meanings-usage-and-english-comparisons); agreed meaning-level ownership, record details proposed |
| Context and persistence boundary | [D13 flow](decisions/contextual-word-processing.md#temporary-input-and-result-boundary); accepted boundary |
| Updates and revision history | [Future iteration](#future-iteration-enrichment-updates-and-revision-history); frozen under D18, including D17 retention |
| Expressions and components | [Future iteration](#future-iteration-expressions-and-their-component-words); deferred under D10 |
| Song vocabulary and grammar discovery | [Song reference and discovery](#minimal-song-reference-and-future-grammar-discovery); D21 full-song temporary scope accepted, future schema proposed |

## Documentation and implementation boundary

Record answers here by stable decision ID, revise the relevant diagram, then move to the next piece. Keep every workshop diagram as Mermaid source in the repository and include all diagram/documentation changes in the final commit/push checkpoint requested by the user. Mark proposed diagrams distinctly from accepted concepts. Do not automatically adopt unanswered recommendations. The agreed domain and retention choices are now represented in isolated Prisma and operation-specific Zod/frontend drafts; future integration must preserve these boundaries. No prompts, provider code, data, dependencies or migrations have changed for this workshop.
