# Database interaction diagrams

Atlas version 2, 2026-12-02. These sequence diagrams specify intended application interactions, not existing endpoints, scheduled jobs or fixed AI call counts. Read top to bottom. Solid arrows are requests/actions; dashed arrows return results. `alt` branches are alternatives. All provider work occurs outside database transactions. [Atlas guide](../README.md).

## SEQ-01 — Read a known dictionary word

![diagram](./interactions-1.svg)

Exact `se` and `sé` remain distinct. Dictionary lookup can return lexical alternatives; selecting an interpretation in a sentence still needs that occurrence's original context. An optional accent-insensitive suggestion must never silently merge identities. Missing lookup is not proof of an invalid word and does not itself persist a guess.

### Worked example — looking up hablemos again

1. The learner looks up **hablemos**.
2. The app finds stored WrittenForm W1 and FormAnalysis A1, which leads to **hablar**.
3. It reads the supported meanings and forms already in our database.
4. The learner sees that dictionary information. No morphology API call is needed for this normal read.

Context is still used for occurrence analysis. D41 does not require selecting one contextual meaning before making independently supported dictionary meanings/POS available.

## SEQ-02 — Analyze a word and populate supported dictionary data

![diagram](./interactions-2.svg)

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

![diagram](./interactions-3.svg)

Catalogue preparation and lesson preparation have separate requests in [preparation contracts](../../../../lib/contracts/preparation/README.md). PREPARED catalogue results mean a counting scope and explicit topic statuses exist, not that all predicates succeeded. Source/segmentation failure cannot replace a valid profile with invented zeros. Publish a coherent snapshot atomically; do not mix denominators or analyzer versions across topics.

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

![diagram](./interactions-4.svg)

This diagram specifies field ownership, not a new scheduler or feedback workflow. Concurrent writers must use field-specific atomic updates so an automatic update cannot erase an owner adjustment. Returning to INHERIT relinquishes the override deliberately. Removing a word does not delete its shared dictionary entry.

### Worked example — the owner removes hablar from a song

| Moment | automaticSelected | ownerOverride | Is hablar shown for this song? |
| --- | --- | --- | --- |
| Automatic selection chooses it | true | INHERIT | Yes |
| Owner removes it | true | EXCLUDE | No |
| A later automatic pass chooses it again | true | EXCLUDE | No; the owner's choice remains |
| Owner returns it to automatic selection | true | INHERIT | Yes |

Only the song's selection changes. **Hablar stays in the shared dictionary.** When its song link is hidden, its selected meaning links are hidden too. The example describes field precedence if another automatic pass occurs; it does not introduce the deferred scheduling/refresh workflow.
