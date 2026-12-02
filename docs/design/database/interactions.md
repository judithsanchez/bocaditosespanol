# Database interaction diagrams

Atlas version 1, 2026-12-02. These sequence diagrams specify intended application interactions, not existing endpoints, scheduled jobs or fixed AI call counts. Read top to bottom. Solid arrows are requests/actions; dashed arrows return results. `alt` branches are alternatives. All provider work occurs outside database transactions. [Atlas guide](README.md).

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

If the word is being interpreted inside a new sentence, the app still uses that sentence's context to choose among supported analyses. Recognizing the spelling alone does not settle every contextual meaning.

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
        App->>App: Complete meanings, usage and comparisons, preserve<br/>supported alternatives
        App->>App: Build and validate source-free dictionary snapshot
        App->>DB: Short atomic transaction for accepted records and<br/>truthful statuses
        DB-->>App: Stored entry, senses, forms, analyses and evidence
        App-->>Activity: Reusable IDs and temporary contextual interpretation
    else Existing independent facts are sufficient
        App-->>Activity: Reuse stored facts, retain contextual choice only in<br/>memory
    end
```

Initial enrichment can use the existing AI responsibilities for meanings/usage/comparisons even when classification is fully programmatic. Boxes do not authorize a new operation or changes to prompts. Failed operations follow bounded retry/preparation-failure rules and must not enter the completed-uncertainty branch. Validation errors and provider payloads must be redacted rather than serialized with context.

If identity is supported but grammar is incomplete, store only supported independent facts with honest coverage/status. D23 governs unresolved grammar display. If identity itself remains uncertain, D37 keeps that word analysis temporary; sentence translations and all other required preparation remain subject to their own readiness checks. No assumed meaning or inferred canonical relation becomes global merely because an AI returned valid JSON.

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
    actor Learner
    participant App as Activity orchestration
    participant Memory as Temporary source and results
    participant Analyze as Analysis and validation
    participant DB as PostgreSQL via Prisma
    Learner->>App: Open a catalogue song
    App->>DB: Read song, artist credits and reusable dictionary data
    DB-->>App: Metadata and independent lexical facts
    App->>Memory: Obtain permitted source material or reusable in-memory<br/>results
    Note over Memory,Analyze: No durable full lyrics, sentence translations or<br/>occurrence index
    Memory->>Analyze: Full-song context, selected activity material for<br/>display preparation
    Analyze->>Analyze: Analyze original contexts and identify repeated<br/>passages temporarily
    Analyze->>Analyze: Count each repeated passage once, same retained-word<br/>denominator
    Analyze-->>Memory: Literal/natural translations, insights and contextual<br/>results
    alt Completed grammar analysis is resolved
        Analyze->>DB: Atomic READY profile and all 69 counts, selected<br/>supported word links
    else Completed grammar analysis remains unresolved
        Analyze->>DB: Atomic UNRESOLVED profile without topic counts,<br/>supported word links only
    else Required processing failed after bounded retries
        Analyze-->>App: Preparation failure, publish no successful replacement
        App-->>Learner: Activity unavailable, retry action
    end
    opt All required activity preparation is satisfied
        App->>DB: Read current validated profile and effective<br/>vocabulary selections
        DB-->>App: Aggregates and selected entry or sense IDs
        App->>App: Derive rates, omit unresolved grammar, apply owner<br/>overrides
        Memory-->>App: Temporary translations and optional insights
        App-->>Learner: Prepared activity with supported dictionary<br/>information
    end
```

A count is an occurrence count, not a percentage. The displayed rate is `100 × count / countedWordCount`; zero denominator produces no rate. Topics overlap, so their counts are not summed into a family total. READY requires coverage of the complete configured catalogue; absent results are not zero. UNRESOLVED hides the entire song grammar section without an uncertainty label. Provider failure is not UNRESOLVED and cannot mark incomplete preparation ready.

The diagram does not prescribe refetching/reprocessing on every open: reuse permitted in-memory activity results and completed independent dictionary facts. Full-song grammar analysis does not grant permission to display/cache the full lyrics. Exact passage segmentation and full-song recognizer coverage require implementation/evaluation; the equality/counting policy is already agreed.

### Worked example — the song has 4 present-subjunctive occurrences

| Step | What happens in this invented example |
| --- | --- |
| Temporary input | The full song contains 400 words before repeated passages are removed from the count. |
| Counted material | Counting repeated passages once leaves 200 words. Original contexts are still analyzed. |
| Topic result | The analyzer finds 4 PRESENT_SUBJUNCTIVE occurrences in that retained material. |
| Database | Save the integer count 4 and denominator 200, together with the complete required topic results and profile metadata. Save no source passages. |
| Student display | Calculate 2 occurrences per 100 words. Show supported dictionary links and the temporary sentence translations. |

The figures are illustrative, not a real-song measurement. If completed grammar analysis remains unresolved, the student sees no song grammar section. If required preparation fails after retries, the activity stays unavailable; neither case becomes a fabricated zero.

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
