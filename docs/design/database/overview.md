# System and storage boundary

Atlas version 2, 2026-12-02. This is the target architecture; the retained processing core has not been connected to Prisma. [Atlas guide](README.md).

## OV-01 — What persists and what stays temporary

```mermaid
flowchart TB
    UI["Learner activity"] --> SERVICE["Application orchestration"]
    subgraph MEMORY["Temporary activity memory"]
        CONTEXT["Original sentences and target occurrences"]
        RESULTS["Literal and natural translations<br/>Learning insights and contextual choices"]
        UNKNOWN["Uncertain word identity<br/>No dictionary entry"]
    end
    SERVICE --> CONTEXT
    CONTEXT --> PROCESS["Programmatic analysis<br/>AI enrichment and contextual help as needed"]
    PROCESS --> RESULTS
    PROCESS --> UNKNOWN
    PROCESS --> VALIDATE["Reconcile identity and evidence<br/>Validate independent facts and aggregates"]
    subgraph STORED["Persistent PostgreSQL database through Prisma"]
        DICT["Dictionary<br/>Entries, meanings, forms and grammar"]
        EVIDENCE["Evidence and completion status"]
        SONG["Songs and artist credits"]
        DISCOVERY["Independent topic results and selected word links"]
    end
    VALIDATE --> DICT
    VALIDATE --> EVIDENCE
    VALIDATE --> DISCOVERY
    SERVICE -->|"validated catalogue metadata"| SONG
    DICT --> RESPONSE["Explicit frontend response mapping"]
    SONG --> RESPONSE
    DISCOVERY --> RESPONSE
    RESPONSE --> UI
    RESULTS --> UI
```

D43 separates advance catalogue preparation from on-demand excerpt lessons; see [the interaction flow](interactions.md#seq-03--analyze-a-full-song-and-deliver-an-activity). D41 derives word availability from supported English dictionary meanings and POS, independently of full enrichment.

Only independent dictionary translations persist. Whole-sentence translations, source sentences, occurrence positions, raw provider responses and sentence-derived insights stay out of the database, durable queues and logs. D37 adds that uncertain canonical identity/POS never creates a provisional dictionary record. The existing narrow owner-selected browser source-excerpt exception remains separate from this database design; it never permits durable translation caching.

The processing box does not define a new AI call or a fixed call count. Existing required enrichment responsibilities must be preserved when adapters are implemented. Normal dictionary reads reuse locally stored forms and grammar.

### Worked example — a sentence containing hablemos

Imagine the app receives **“Quiero que hablemos mañana.”** This is a sentence written for this documentation, not a lyric. The app needs the whole sentence to understand the particular use of **hablemos**.

```mermaid
flowchart TB
    INPUT["Temporary input<br/>Quiero que hablemos mañana.<br/>Target word: hablemos"]
    ANALYZE["Understand this use of hablemos<br/>and check the dictionary information"]
    TEMP["Keep with this activity only<br/>The original sentence<br/>Literal: I want that we speak tomorrow.<br/>Natural: I want us to talk tomorrow.<br/>Any explanation of this sentence"]
    SAVE["Save or reuse in the dictionary<br/>Canonical verb: hablar<br/>Written form: hablemos<br/>Supported grammar and word meanings<br/>Sources and other supported forms"]
    INPUT --> ANALYZE
    ANALYZE --> TEMP
    ANALYZE --> SAVE
```

The learner can see the sentence translations, but those translations do not become dictionary records. The reusable fact is that **hablemos** can be a form of **hablar**, with the supported grammatical analyses. Other supported uses remain available in the dictionary even when this sentence selects one of them. If the word cannot be identified confidently, its uncertain analysis stays temporary instead of being saved as a guessed entry.

The arrows describe the intended result, not a fixed number of AI calls or a completed tool integration. The narrow browser-cache exception for owner-selected source excerpts remains as described above.

## OV-02 — How the stored pieces fit

```mermaid
flowchart LR
    FORM["Written form<br/>hablemos"] --> ANALYSIS["Grammatical analysis<br/>one coherent combination"]
    ANALYSIS --> ENTRY["Canonical entry<br/>hablar · VERB"]
    ENTRY --> SENSE["Meanings<br/>English equivalents and usage"]
    ENTRY --> COVERAGE["Supported forms and source evidence"]
    SONG["Song<br/>video ID, title, ordered artists"] --> LINK["Selected word link<br/>optional supported meanings"]
    LINK --> ENTRY
    LINK -.-> SENSE
    SONG --> COUNTS["READY topic counts<br/>rate derived per 100 retained words"]
```

This is a conceptual map, not a foreign-key diagram. Follow [the ER diagrams](entities.md) for exact fields and cardinalities. A form can have several analyses, and the same spelling can refer to different entries. Word links do not store lyric positions or a complete ordered token list.

### Worked example — two forms, one shared dictionary word

A learner can encounter **hablo** in one lesson and **hablemos** in another. The app retains the spelling and grammar of each form, while both lead to the reusable **hablar** entry and its meanings.

```mermaid
flowchart LR
    W1["hablo<br/>one written form"] --> A1["Present indicative<br/>first-person singular"]
    W2["hablemos<br/>another written form"] --> A2["Present subjunctive<br/>first-person plural"]
    A1 --> E["hablar<br/>shared verb entry"]
    A2 --> E
    E --> S["One supported meaning<br/>English: speak / talk"]
```

This shows one analysis per spelling and one meaning for illustration. It is not an exhaustive list of analyses or meanings. A song may highlight **hablar**, optionally link the supported meaning, and store grammar totals without saving either lesson sentence. The selected meaning does not restrict access to the word's other dictionary meanings.
