# System and storage boundary

Atlas version 1, 2026-12-02. This is the target architecture; the retained processing core has not been connected to Prisma. [Atlas guide](README.md).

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
        DISCOVERY["Grammar counts and selected word links"]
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

Only independent dictionary translations persist. Whole-sentence translations, source sentences, occurrence positions, raw provider responses and sentence-derived insights stay out of the database, durable queues and logs. D37 adds that uncertain canonical identity/POS never creates a provisional dictionary record. The existing narrow owner-selected browser source-excerpt exception remains separate from this database design; it never permits durable translation caching.

The processing box does not define a new AI call or a fixed call count. Existing required enrichment responsibilities must be preserved when adapters are implemented. Normal dictionary reads reuse locally stored forms and grammar.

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
    SONG --> COUNTS["Grammar topic counts<br/>rate derived per 100 retained words"]
```

This is a conceptual map, not a foreign-key diagram. Follow [the ER diagrams](entities.md) for exact fields and cardinalities. A form can have several analyses, and the same spelling can refer to different entries. Word links do not store lyric positions or a complete ordered token list.
