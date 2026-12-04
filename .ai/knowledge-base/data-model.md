# Data relationships and vocabulary scope

Source inspected on 2026-12-01; no processing job executed. Product choices below were confirmed by the user on that date and are distinct from implemented behavior.

## Current replacement — 2026-12-03

Canonical contracts are in [`lib/contracts`](../../lib/contracts); the [song coordinator](../../lib/pipelines/song/README.md) preserves transient occurrences and uses accepted dictionary entries rather than the old flattened token model. Prisma/storage integration remains pending. The old formatter, token factory and coordinator were [retired](../../lib/pipelines/ContentProcessingPipeline.md). Legacy services/types and saved data remain unchanged.

## Historical legacy model

- [Content](../../lib/types/content.ts): a song, book excerpt, or video transcript containing original text, metadata, processed sentences, and ordered sentence IDs.
- [Sentences](../../lib/types/sentence.ts): text, literal and contextual English translations, token references, optional learning insights, and processing state. The retired formatter reused IDs for repeated normalized sentences within a content item while preserving the repeated references in content order.
- [Tokens](../../lib/types/token.ts): shared words, punctuation, and emojis. The retired factory identified words by lowercased written form, such as `token-banco`. Accents remain significant; inflections such as `casa` and `casas` are separate entries. Identity does not include language or region.
- [Senses](../../lib/types/sense.ts): multiple meanings attached to a word, with English translations, part of speech, and optional grammatical information. Sentences reference tokens, without an explicit per-occurrence selection of a sense.

Content IDs derive from content type, title, and main contributor; sentence IDs derive from a within-content sentence number, title, and contributor. These are generated identifiers, not a guarantee against collisions. These are historical identifiers from the retired coordinator and formatter.

## Meaning generation

The [sense prompt](../../lib/factories/TokenAIEnrichmentInstructionFactory.ts) asks AI to list distinct semantic meanings of a word, not only its meaning in the originating sentence. It explicitly excludes minor usage variations and includes examples with multiple parts of speech. Thus `banco` is intended to have multiple senses in its shared entry. This does not guarantee exhaustive dictionary coverage or establish what any particular stored entry contains.

The [AI response schema](../../lib/factories/TokenAIEnrichmentFactory.ts) requires sense identifiers, part of speech, and English translations. Definitions and example sentences are not required fields in that contract; earlier conversational descriptions overstated this step's output.

## Confirmed product intent

- Preserve all supported dictionary meanings, not only a meaning selected for the current sentence. Clarified 2026-12-02: the activity's word information depends on learner level/activity; default ordering and access to other meanings remain undecided. D40/D41 disable details only when a supported English dictionary meaning or known POS is unavailable; further grammar and sentence-specific sense selection are not required for readiness. This does not delete reusable dictionary meanings. See [core product intent](product-intent.md).
- Spanish is the only source language in scope for now. The current implementation uses English translation fields; the user has not separately decided future explanation-language support.

These choices document intended behavior, not a newly implemented interface. Exhaustiveness of AI-generated meanings remains unverified. See the [orchestrator guide](orchestrator.md) for the separate completion gap.
