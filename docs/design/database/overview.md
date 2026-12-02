# How the app uses and saves information

This page describes the planned system. It has not been connected to a database yet. [Guide to the diagrams](README.md).

## OV-01 — What we save and what we use temporarily

Bocaditos turns songs into Spanish lessons. It uses the lyrics to understand words in their sentences and prepare translations and explanations. **We save reusable word information and song details, but we do not save the lyrics or their sentence translations in our database.**

Read the chart from top to bottom: prepare the lesson, then separate material needed for this activity from information we can reuse in future lessons.

```mermaid
flowchart TB
    SONG["Start with a song<br/>Its details and lyrics"]
    PREPARE["Prepare the lesson<br/>Use language tools and AI to understand the text"]
    TEMP["Use for this activity only<br/>Lyrics and sentence translations<br/>Learning explanations<br/>Word analyses we cannot confirm"]
    CHECK["Check information before saving it"]
    SAVE["Save for future lessons<br/>Word meanings, grammar and word forms<br/>Song title, artists and YouTube ID<br/>Grammar counts and selected words<br/>Information sources and completed checks"]
    SONG --> PREPARE
    PREPARE --> TEMP
    PREPARE --> CHECK
    CHECK --> SAVE
```

For example, a lesson might contain **hablemos**. We can save its link to **hablar**, its grammatical information and supported forms in the dictionary. We do not save the song sentence containing it or the English translation of that sentence. If we cannot confidently identify a word, its analysis stays temporary instead of becoming a guessed dictionary entry.

### What the labels mean

| Label | Plain-language meaning |
| --- | --- |
| Word forms | Different forms of the same dictionary word, such as `hablar`, `hablo` and `hablemos`. |
| Grammar counts | How often a topic appears in a song, counting repeated passages once. We save totals, not the sentences or their positions. |
| Selected words | Links from a song to useful dictionary words, with an optional link to a specific supported meaning. This is not a stored copy of every lyric word. |
| Information sources and completed checks | Which tool or source supplied a word fact, which checks finished, and where information is still missing or uncertain. |
| Use for this activity only | Keep this material in temporary working memory while preparing or using the lesson. Do not keep permanent copies in the database, saved browser data, background tasks or logs. The limited excerpt exception is explained below. |

**Word translations and sentence translations are different.** An English equivalent for a dictionary meaning can be saved and reused. A translation of a sentence from a song stays temporary.

A separate, previously agreed exception lets the owner choose specific source excerpts that may be saved in the learner's browser. That exception does not allow saving full lyrics or sentence translations, and it does not change what belongs in our database.

For implementation details, the planned database is PostgreSQL and the application accesses it through Prisma. The [interaction diagrams](interactions.md) explain the checks and database reads/writes. This overview does not prescribe the number of AI calls or change the agreed processing workflow.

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
