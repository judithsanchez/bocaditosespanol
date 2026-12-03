# System and storage boundary

Atlas version 2, 2026-12-02. This is the target architecture; the retained processing core has not been connected to Prisma. [Atlas guide](../README.md).

## OV-01 — What persists and what stays temporary

![diagram](./overview-1.svg)

D43 separates advance catalogue preparation from on-demand excerpt lessons; see [the interaction flow](../interactions.md#seq-03--analyze-a-full-song-and-deliver-an-activity). D41 derives word availability from supported English dictionary meanings and POS, independently of full enrichment.

Only independent dictionary translations persist. Whole-sentence translations, source sentences, occurrence positions, raw provider responses and sentence-derived insights stay out of the database, durable queues and logs. D37 adds that uncertain canonical identity/POS never creates a provisional dictionary record. The existing narrow owner-selected browser source-excerpt exception remains separate from this database design; it never permits durable translation caching.

The processing box does not define a new AI call or a fixed call count. Existing required enrichment responsibilities must be preserved when adapters are implemented. Normal dictionary reads reuse locally stored forms and grammar.

### Worked example — a sentence containing hablemos

Imagine the app receives **“Quiero que hablemos mañana.”** This is a sentence written for this documentation, not a lyric. The app needs the whole sentence to understand the particular use of **hablemos**.

![diagram](./overview-2.svg)

The learner can see the sentence translations, but those translations do not become dictionary records. The reusable fact is that **hablemos** can be a form of **hablar**, with the supported grammatical analyses. Other supported uses remain available in the dictionary even when this sentence selects one of them. If the word cannot be identified confidently, its uncertain analysis stays temporary instead of being saved as a guessed entry.

The arrows describe the intended result, not a fixed number of AI calls or a completed tool integration. The narrow browser-cache exception for owner-selected source excerpts remains as described above.

## OV-02 — How the stored pieces fit

![diagram](./overview-3.svg)

This is a conceptual map, not a foreign-key diagram. Follow [the ER diagrams](../entities.md) for exact fields and cardinalities. A form can have several analyses, and the same spelling can refer to different entries. Word links do not store lyric positions or a complete ordered token list.

### Worked example — two forms, one shared dictionary word

A learner can encounter **hablo** in one lesson and **hablemos** in another. The app retains the spelling and grammar of each form, while both lead to the reusable **hablar** entry and its meanings.

![diagram](./overview-4.svg)

This shows one analysis per spelling and one meaning for illustration. It is not an exhaustive list of analyses or meanings. A song may highlight **hablar**, optionally link the supported meaning, and store grammar totals without saving either lesson sentence. The selected meaning does not restrict access to the word's other dictionary meanings.
