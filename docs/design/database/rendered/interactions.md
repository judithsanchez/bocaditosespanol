<!-- Generated from ../interactions.md; edit the Mermaid source and regenerate. -->

# Database interaction diagrams

Atlas version 1, 2026-12-02. These sequence diagrams specify intended application interactions, not existing endpoints, scheduled jobs or fixed AI call counts. Read top to bottom. Solid arrows are requests/actions; dashed arrows return results. `alt` branches are alternatives. All provider work occurs outside database transactions. [Atlas guide](../README.md).

## SEQ-01 — Read a known dictionary word

![diagram](./interactions-1.svg)

Exact `se` and `sé` remain distinct. Dictionary lookup can return lexical alternatives; selecting an interpretation in a sentence still needs that occurrence's original context. An optional accent-insensitive suggestion must never silently merge identities. Missing lookup is not proof of an invalid word and does not itself persist a guess.

## SEQ-02 — Analyze a word and populate supported dictionary data

![diagram](./interactions-2.svg)

Initial enrichment can use the existing AI responsibilities for meanings/usage/comparisons even when classification is fully programmatic. Boxes do not authorize a new operation or changes to prompts. Failed operations follow bounded retry/preparation-failure rules and must not enter the completed-uncertainty branch. Validation errors and provider payloads must be redacted rather than serialized with context.

If identity is supported but grammar is incomplete, store only supported independent facts with honest coverage/status. D23 governs unresolved grammar display. If identity itself remains uncertain, D37 keeps that word analysis temporary; sentence translations and all other required preparation remain subject to their own readiness checks. No assumed meaning or inferred canonical relation becomes global merely because an AI returned valid JSON.

## SEQ-03 — Analyze a full song and deliver an activity

![diagram](./interactions-3.svg)

A count is an occurrence count, not a percentage. The displayed rate is `100 × count / countedWordCount`; zero denominator produces no rate. Topics overlap, so their counts are not summed into a family total. READY requires coverage of the complete configured catalogue; absent results are not zero. UNRESOLVED hides the entire song grammar section without an uncertainty label. Provider failure is not UNRESOLVED and cannot mark incomplete preparation ready.

The diagram does not prescribe refetching/reprocessing on every open: reuse permitted in-memory activity results and completed independent dictionary facts. Full-song grammar analysis does not grant permission to display/cache the full lyrics. Exact passage segmentation and full-song recognizer coverage require implementation/evaluation; the equality/counting policy is already agreed.

## SEQ-04 — Automatic vocabulary and owner adjustments

![diagram](./interactions-4.svg)

This diagram specifies field ownership, not a new scheduler or feedback workflow. Concurrent writers must use field-specific atomic updates so an automatic update cannot erase an owner adjustment. Returning to INHERIT relinquishes the override deliberately. Removing a word does not delete its shared dictionary entry.
