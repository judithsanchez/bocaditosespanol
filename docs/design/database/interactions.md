# Database interaction diagrams

Atlas version 2, 2026-12-02. These sequence diagrams specify intended application interactions, not existing endpoints, scheduled jobs or fixed AI call counts. Read top to bottom. Solid arrows are requests/actions; dashed arrows return results. `alt` branches are alternatives. All provider work occurs outside database transactions. [Atlas guide](README.md).

## SEQ-01 — Read a known dictionary word

```mermaid
sequenceDiagram
    actor Learner
    participant App as Future application service
    participant DB as PostgreSQL via Prisma
    participant Map as Response mapper
    Learner->>App: Look up a written form
    App->>App: NFC and lowercase, preserve accents
    App->>DB: Read exact spelling, analyses and accepted relations
    DB-->>App: Candidate entries, supported forms and meanings
    alt Supported entries found
        App->>Map: Explicit source-free dictionary projection
        Map-->>Learner: Entries, meanings, forms and supported usage
    else No accepted match
        App-->>Learner: No established dictionary match
        Note over App,DB: Do not invent an entry or mark unchecked data complete
    end
    Note over App,DB: Normal reads do not call a third-party morphology<br/>service
```

Exact `se` and `sé` remain distinct. Dictionary lookup can return lexical alternatives; selecting an interpretation in a sentence still needs that occurrence's original context. An optional accent-insensitive suggestion must never silently merge identities. Missing lookup is not proof of an invalid word and does not itself persist a guess.

### Worked example — looking up hablemos again

1. The learner looks up **hablemos**.
2. The app finds stored WrittenForm W1 and FormAnalysis A1, which leads to **hablar**.
3. It reads the supported meanings and forms already in our database.
4. The learner sees that dictionary information. No morphology API call is needed for this normal read.

Context is still used for occurrence analysis. D41 does not require selecting one contextual meaning before making independently supported dictionary meanings/POS available.

## SEQ-02 — Analyze a word and populate supported dictionary data

```mermaid
sequenceDiagram
    participant Activity as Temporary activity context
    participant App as Orchestrator and validators
    participant DB as PostgreSQL via Prisma
    participant Tools as Morphology tools
    participant AI as Existing enrichment operations
    Activity->>App: Original sentence, target span and occurrence ID
    App->>DB: Read matching forms, accepted relations and completion
    DB-->>App: Existing lexical candidates and reusable enrichment
    opt Required lexical data is missing
        App->>Tools: Analyze candidates and obtain supported forms
        Tools-->>App: Analyses, source version and explicit coverage gaps
    end
    opt Contextual ambiguity or missing independent facts
        App->>AI: Original context, target occurrence and known<br/>candidates
        AI-->>App: Contextual result and lexical proposals
    end
    App->>App: Validate IDs, enum features, evidence and identity
    alt Identity or POS remains uncertain after completed analysis
        App-->>Activity: Keep unresolved word analysis in memory
        Note over App,DB: D37 - no provisional entry or persistent song-word<br/>link
    else Supported identity with new required enrichment
        App->>App: Accept supported English meanings and POS,<br/>record optional enrichment status
        App->>App: Build and validate source-free dictionary snapshot
        App->>DB: Short atomic transaction for accepted records and<br/>truthful statuses
        DB-->>App: Stored entry, senses, forms, analyses and evidence
        App-->>Activity: Reusable IDs and temporary contextual interpretation
    else Existing independent facts are sufficient
        App-->>Activity: Reuse stored facts, retain contextual choice only in<br/>memory
    end
```

Initial enrichment can use the existing AI responsibilities for meanings/usage/comparisons even when classification is fully programmatic. Boxes do not authorize a new operation or changes to prompts. Failed operations retain bounded retries and truthful FAILED status. D42 isolates word failures when their minimum remains unavailable; optional enrichment failures do not disable an otherwise ready word. Validation errors and provider payloads must be redacted rather than serialized with context.

If identity is supported but detailed grammar is incomplete, store supported independent facts with honest coverage/status. D41 permits word availability with supported English meanings and POS; morphology may be absent. If identity itself remains uncertain, D37 keeps that word analysis temporary; sentence translations and all other required preparation remain subject to their own readiness checks. No assumed meaning or inferred canonical relation becomes global merely because an AI returned valid JSON.

### Worked example — encountering hablemos for the first time

1. The temporary input is the author-written sentence **“Quiero que hablemos mañana.”**, with **hablemos** identified as the target.
2. The app checks its own dictionary. If the required information is missing, it consults the selected language tools and uses contextual AI help where needed.
3. It verifies the proposed **hablar** identity, supported analyses and the other required word information. It collects all forms supported by the selected source/version.
4. Accepted independent facts become dictionary records like E1, W1 and A1. The sentence, its translations and its sentence-specific explanation remain temporary.
5. If identity is still uncertain, no guessed dictionary entry is created. If a provider failed, the app follows the existing retry/failure rules instead of calling that uncertainty.

These steps explain the intended flow. They are not a promise that one tool can supply everything or that exactly one AI call will be used.

## SEQ-03 — Analyze a full song and deliver an activity

```mermaid
sequenceDiagram
    participant Prep as Advance catalogue preparation
    participant App as Application and validators
    participant DB as PostgreSQL via Prisma
    actor Learner
    participant Memory as Temporary lesson source and results
    Prep->>App: Prepare catalogue song by ID
    App->>App: Fetch source transiently, analyze full song,<br/>establish repeated-passage denominator
    App->>DB: Atomic profile with 69 topic statuses,<br/>READY counts and accepted dictionary facts
    Note over App,DB: Unavailable topics carry null counts, not zero<br/>No lyrics or occurrence index persisted
    Learner->>App: Filter catalogue by grammar topics
    App->>DB: Query READY topics with positive counts<br/>using explicit ALL or ANY semantics
    DB-->>App: Matching songs and supported summaries
    App-->>Learner: Project catalogue results
    Learner->>App: Select song and retain filter focus
    App->>Memory: Obtain source or permitted in-memory results
    App->>App: Choose coherent excerpts under owner policy<br/>and verify requested topic focus
    App->>Memory: Prepare literal/natural translations,<br/>insight analysis and word resolutions
    alt Source or required lesson results unavailable
        App-->>Learner: Explicit unavailable result, no false completion
    else Required lesson results ready
        App->>DB: Read accepted English dictionary meanings and POS
        DB-->>App: Independent minimums and optional enrichments
        App->>App: Map each word independently<br/>Unavailable minimum disables only that word
        Memory-->>App: Temporary sentences and translations
        App-->>Learner: READY activity with per-word availability
    end
```

Catalogue preparation and lesson preparation have separate requests in [preparation contracts](../../../lib/contracts/preparation/README.md). PREPARED catalogue results mean a counting scope and explicit topic statuses exist, not that all predicates succeeded. Source/segmentation failure cannot replace a valid profile with invented zeros. Publish a coherent snapshot atomically; do not mix denominators or analyzer versions across topics.

The discovery helper matches only positive READY counts. An evaluated zero remains a valid summary result but is not a positive filter match. ALL/ANY is explicit in the backend contract; no frontend filter layout is selected. Missing/unresolved/unsupported/failed topics cannot satisfy filters.

On selection, the request carries a song ID and optional grammar focus, never learner-submitted lyrics. The backend inspects transient lyrics to select excerpts. READY responses must match the request/song and report matched topics satisfying its focus; this checks declared coverage, not linguistic truth. NO_SUITABLE_EXCERPT is an explicit internal outcome, without selecting a fallback UI or an excerpt-length policy.

Word availability is derived from accepted dictionary minima and separately validated lexical bindings, not AI proposals or a chosen contextual interpretation. Optional enrichment or contextual-analysis failures do not remove supported minima. An unavailable minimum disables that word only. Missing required sentence translations or insight analysis prevents a READY lesson; a completed insight analysis may return no insight. All lyric-bearing results remain memory-only.

### Worked example — the song has 4 present-subjunctive occurrences

| Step | What happens in this invented example |
| --- | --- |
| Advance preparation | Analyze 400 source words transiently; deduplicated counting scope contains 200 words. |
| Independent topics | PRESENT_SUBJUNCTIVE is READY with count 4; another topic is UNRESOLVED with a null count. |
| Catalogue result | Store statuses and denominator; publish 2 occurrences per 100 words for the supported topic. |
| Filter and select | The song matches present subjunctive; then the learner selects it. |
| Lesson preparation | Choose relevant excerpts from transient lyrics and generate sentence translations. |
| Word failure | One word has no supported English meaning; its text remains while details are unavailable. Other ready words work. |

These are illustrative values, not a real-song measurement. Full-song analysis does not expand excerpt persistence. Reuse permitted in-memory lesson results and independent dictionary facts; do not regenerate the whole catalogue merely because a learner opens a song.

## SEQ-04 — Automatic vocabulary and owner adjustments

```mermaid
sequenceDiagram
    participant Auto as Automatic selection
    actor Owner
    participant App as Authorized selection writer
    participant DB as PostgreSQL via Prisma
    participant Map as Student response mapper
    Auto->>App: Selected supported word IDs and optional sense IDs
    App->>App: Validate IDs, ownership and source-free payload
    App->>DB: Update automaticSelected only, preserve ownerOverride
    Owner->>App: Include, exclude or return a selection to automatic
    App->>App: Authorize owner action and validate target ownership
    App->>DB: Update ownerOverride only, keep explicit exclusions
    Note over App,DB: Including a sense also explicitly includes its parent<br/>word atomically
    DB-->>Map: Automatic flags and owner overrides
    Map->>Map: INCLUDE wins, EXCLUDE hides, INHERIT follows automatic
    Map->>Map: A hidden word hides all its sense links
    Map-->>App: Effective selected words and optional meaning IDs
```

This diagram specifies field ownership, not a new scheduler or feedback workflow. Concurrent writers must use field-specific atomic updates so an automatic update cannot erase an owner adjustment. Returning to INHERIT relinquishes the override deliberately. Removing a word does not delete its shared dictionary entry.

### Worked example — the owner removes hablar from a song

| Moment | automaticSelected | ownerOverride | Is hablar shown for this song? |
| --- | --- | --- | --- |
| Automatic selection chooses it | true | INHERIT | Yes |
| Owner removes it | true | EXCLUDE | No |
| A later automatic pass chooses it again | true | EXCLUDE | No; the owner's choice remains |
| Owner returns it to automatic selection | true | INHERIT | Yes |

Only the song's selection changes. **Hablar stays in the shared dictionary.** When its song link is hidden, its selected meaning links are hidden too. The example describes field precedence if another automatic pass occurs; it does not introduce the deferred scheduling/refresh workflow.
