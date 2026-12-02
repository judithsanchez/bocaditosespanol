<!-- Generated from ../interactions.md; edit the Mermaid source and regenerate. -->

# Database interaction diagrams

Atlas version 1, 2026-12-02. These sequence diagrams specify intended application interactions, not existing endpoints, scheduled jobs or fixed AI call counts. Read top to bottom. Solid arrows are requests/actions; dashed arrows return results. `alt` branches are alternatives. All provider work occurs outside database transactions. [Atlas guide](../README.md).

## SEQ-01 — Read a known dictionary word

![diagram](./interactions-1.svg)

Exact `se` and `sé` remain distinct. Dictionary lookup can return lexical alternatives; selecting an interpretation in a sentence still needs that occurrence's original context. An optional accent-insensitive suggestion must never silently merge identities. Missing lookup is not proof of an invalid word and does not itself persist a guess.

### Worked example — looking up hablemos again

1. The learner looks up **hablemos**.
2. The app finds stored WrittenForm W1 and FormAnalysis A1, which leads to **hablar**.
3. It reads the supported meanings and forms already in our database.
4. The learner sees that dictionary information. No morphology API call is needed for this normal read.

If the word is being interpreted inside a new sentence, the app still uses that sentence's context to choose among supported analyses. Recognizing the spelling alone does not settle every contextual meaning.

## SEQ-02 — Analyze a word and populate supported dictionary data

![diagram](./interactions-2.svg)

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

![diagram](./interactions-3.svg)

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
