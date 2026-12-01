# Database design workshop

Started 2026-12-01. **Draft proposals, not implemented tables or finalized AI contracts.** Working direction: PostgreSQL with Prisma and selectively validated JSONB, following the [database research](../research/database-model-choice.md). The user authorized revisiting prior modeling choices and requested diagrams, clarifying questions and incremental documentation. Detailed choices below remain open until answered.

See the [design task](../tasks/database-model-design.md) for progress. Existing [data relationships](data-model.md) document current code; this page is the proposed replacement design, not a second description of implemented behavior.

## Existing product constraints

Source: [dictionary requirements](dictionary-evolution.md), [learning units](learning-insights.md) and the latest accepted [retention decision](decisions/lyric-retention.md).

- Spanish source dictionary; learners can inspect all meanings, not just one contextual meaning.
- Written forms remain individually identifiable and searchable; canonical expressions have their own meanings and link to words.
- Sense-level region/register and cognate information where meanings differ. Unknown is distinct from false.
- Initial required enrichment finishes before an activity opens. Candidate uncertainty differs from provider failure. Later relationship work is separate.
- Preserve revisions for rollback and owner feedback; no routine manual approval gate.
- Persist independent dictionary content and unordered catalogue associations. No server lyric/excerpt collection, reconstructable ordered song-word index, learner progress or learner saved-word feature.
- Owner-selected excerpts may be stored in browser localStorage under the newer accepted exception; eligibility and policy remain separate from server storage. Older memory-only excerpt notes are superseded by that decision.

## Workshop sequence

| Piece | Questions to settle | Status |
| --- | --- | --- |
| 1. Dictionary identity and meanings | Written form versus dictionary entry; shared senses and translation contents | Shared meanings and no definitions/examples agreed; remaining identity details open |
| 2. Grammar, expressions and usage | Coherent analysis alternatives, expression components, regions/register/cognates | Local grammar and all supported forms on entry creation agreed; tool and detailed representation open |
| 3. Enrichment and revision lifecycle | Required categories, candidates, accepted revisions, feedback, rollback and concurrency | Upcoming |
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
| D05 | Resolve observed forms through programmatic morphology before dictionary AI enrichment; enrich/store the canonical lexical entry, such as `hablar` for `hablemos`, while retaining form-specific lookup and grammar. Prefer free tools without API keys or generative-AI token use for this morphology step. | Accepted user direction 2026-12-01; tools and fallback behavior pending |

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
| D04 | Apply canonical lexical entries plus form lookup to verbs, nouns and adjectives, keeping derived words as separate linked entries? | Yes; preserve ambiguous analyses and keep physical lookup implementation separate. | Awaiting user |

D03 now requires all supported forms when adding an entry. The unresolved questions concern lexical identity, tool choice and representation, not whether to persist forms. It does not change the existing requirement to prepare all required information before an activity opens. Expressions, usage details and revision semantics are next discussion pieces.

## Programmatic canonicalization before dictionary AI

D05 records the user's direction, not an implementation change. A resolved lemma with relevant lexical identity (including part of speech) is the unit of reusable AI dictionary enrichment. Check existing accepted enrichment first: discovering `hablamos` after `hablemos` should reuse `hablar`, unless an explicit refresh or missing enrichment requires work. This does not replace original sentence text with infinitives in contextual translation or learning insights.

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
    F["Observed form: hablemos"] --> L["Local form lookup"]
    L -->|"known mapping"| C["Canonical candidate: hablar"]
    L -->|"missing mapping"| M["Programmatic morphology"]
    M --> V["Validate candidates and grammar"]
    V -->|"supported mapping"| C
    V -->|"unresolved or failed"| U["Explicit unresolved outcome"]
    C --> E["Reuse accepted dictionary enrichment"]
    E -->|"missing or explicitly refreshed"| A["AI enriches canonical entry"]
    A --> S["Validate and store entry enrichment"]
```

This is the proposed processing/storage flow. It does not authorize changing current prompts, AI configuration or provider calls during the design workshop.

## Database impact of D03/D06

Accepted on 2026-12-01: adding a word now includes locally persisting its grammar and all supported forms. The morphology provider will be selected later. The following is a proposed relational design for that accepted behavior, not a Prisma migration.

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

Recommended indexes are written-form language/spelling and form-analysis entry/form references. Candidate integrity rules must keep an analysis's entry consistent with its morphology revision and prevent duplicate feature bundles within the same revision. JSON may hold variable grammatical features, while identity and relationships remain relational. Representation of compound forms, refresh/rollback and concurrent entry creation will be specified before schema implementation. Local here means application-owned persistence, not browser localStorage.

## Documentation and implementation boundary

Record answers here by stable decision ID, revise the relevant diagram, then move to the next piece. Do not automatically adopt unanswered recommendations. Only after the domain and retention choices are agreed should we draft Prisma schema and operation-specific AI/Zod/frontend contracts. No prompts, provider code, data, dependencies or migrations have changed for this workshop.
