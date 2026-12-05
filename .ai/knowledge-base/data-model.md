# Data relationships and vocabulary scope

Reviewed 2026-12-04. Canonical runtime schemas are in [`lib/contracts`](../../lib/contracts); the [Prisma design](../../docs/design/database/README.md) describes future persistence. Old content/sentence/token types and JSON snapshots have been removed.

## Current relationships

- Source preparation produces temporary sentences, passages and occurrences with exact source spans. Repeated written forms can share lexical work without losing individual occurrences.
- Morphology preserves lemma/POS alternatives and links to independent paradigms. Expanded forms are not extra occurrences in the song.
- Kaikki evidence preserves separate source entries, senses, labels, form references and provenance. English glosses are not automatically accepted translation equivalents.
- Accepted dictionary contracts separate lexical entries, written variants, analyses and supported meanings. `DictionaryIndex` consumes validated snapshots; the inspector currently starts with an empty accepted snapshot.
- Contextual sense selection, translations and learning insights belong to transient analysis. The coordinator validates supplied results but does not generate them yet.

## Confirmed product intent

Preserve all supported dictionary meanings, not only the meaning selected for one sentence. Learner level/activity governs the information offered; detailed presentation is deferred. D40/D41 require supported English dictionary meanings and known POS for word details, while optional grammar and a unique contextual sense are not readiness requirements. This is distinct from merely receiving unaccepted provider evidence.

Spanish is the source language in scope. Reviewed foreign-language passages and vocalizations remain visible while skipping Spanish word enrichment. English translation is the current target; future explanation-language support is undecided.

See [product intent](product-intent.md), [dictionary evolution](dictionary-evolution.md), [orchestration](orchestrator.md) and [retention](storage.md) for the agreed boundaries.
