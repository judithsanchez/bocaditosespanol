# Word mapping review decisions

Owner decisions from the interactive review, 2026-12-04. These are product/data constraints; implementation status is listed separately.

- Source spelling/capitalization and ordered occurrences are temporary. Canonical saved words and lookup keys are lowercase, preserving accents and meaningful written marks.
- Keep every supported form-to-lemma grammatical reading. Later sentence analysis selects a contextual reading temporarily.
- Map providers into canonical fields and reconcile equivalent claims with provenance. Preserve distinct legitimate readings. Conflicting claims stay unresolved; absent information remains explicitly unknown.
- Calculate spelling-derived properties such as whether a word ends in -mente; do not persist duplicate grammatical flags.
- Each lemma/POS entry has separate senses. A sense can have multiple English equivalents. Conjugated verbs link to infinitive entries and carry grammar; do not store English translations for every conjugated form.
- Keep definitions separately from English equivalents. This supersedes the earlier translations-only/no-definitions design. Dictionary examples remain excluded for now.
- Source regional/register labels belong to the relevant sense; absent labels are unspecified. AI determines slang as later enrichment; the detailed AI/regional/contextual design remains pending. A word-level canBeSlang summary is derived, not an independent duplicated claim; pending assessment must not become false.
- Investigate documented unknown grammar tags and implement reusable mappings. New/ambiguous tags remain visible for review rather than guessed.

## Implementation status

[Grammar tag audit](../tasks/grammar-tag-audit.md) implements documented non-AI feature mapping, lowercase canonical morphology candidates, removal of stored usesMente, and explicit tag diagnostics. It does not implement the entire sense-definition schema change, semantic cross-provider conflict reconciliation, dictionary persistence or AI enrichment. Current Kaikki source glosses remain evidence, not automatically separated English equivalents/definitions. The 2026-12-05 [inspection cleanup](../tasks/inspector-data-cleanup.md) additionally enforces lowercase NFC in durable identity/spelling schemas, verifies rejection of occurrence/native diagnostic fields, and separates form-reference descriptions from lexical meanings in presentation.

[Kaikki cache reliability](../tasks/kaikki-cache-reliability.md) remains backlog. Temporary occurrence/translation retention still follows [storage boundaries](storage.md).
