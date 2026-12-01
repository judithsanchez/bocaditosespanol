# Data relationships and vocabulary scope

Source inspected on 2026-12-01; no processing job executed. Product choices below were confirmed by the user on that date and are distinct from implemented behavior.

## Current model

- [Content](../../lib/types/content.ts): a song, book excerpt, or video transcript containing original text, metadata, processed sentences, and ordered sentence IDs.
- [Sentences](../../lib/types/sentence.ts): text, literal and contextual English translations, token references, optional learning insights, and processing state. The [formatter](../../lib/pipelines/steps/SentenceFormatterStep.ts) reuses IDs for repeated normalized sentences within a content item while preserving the repeated references in content order.
- [Tokens](../../lib/types/token.ts): shared words, punctuation, and emojis. The [factory](../../lib/factories/TokenFactory.ts) identifies words by lowercased written form, such as `token-banco`. Accents remain significant; inflections such as `casa` and `casas` are separate entries. Identity does not include language or region.
- [Senses](../../lib/types/sense.ts): multiple meanings attached to a word, with English translations, part of speech, and optional grammatical information. Sentences reference tokens, without an explicit per-occurrence selection of a sense.

Content IDs derive from content type, title, and main contributor; sentence IDs derive from a within-content sentence number, title, and contributor. These are generated identifiers, not a guarantee against collisions. See the [orchestrator](../../lib/pipelines/ContentProcessingPipeline.ts) and formatter.

## Meaning generation

The [sense prompt](../../lib/factories/TokenAIEnrichmentInstructionFactory.ts) asks AI to list distinct semantic meanings of a word, not only its meaning in the originating sentence. It explicitly excludes minor usage variations and includes examples with multiple parts of speech. Thus `banco` is intended to have multiple senses in its shared entry. This does not guarantee exhaustive dictionary coverage or establish what any particular stored entry contains.

The [AI response schema](../../lib/factories/TokenAIEnrichmentFactory.ts) requires sense identifiers, part of speech, and English translations. Definitions and example sentences are not required fields in that contract; earlier conversational descriptions overstated this step's output.

## Confirmed product intent

- Learners should be able to see all stored meanings and information for a word, not only a meaning selected for the current sentence. A sentence-specific sense selection is not a prerequisite for this experience.
- Spanish is the only source language in scope for now. The current implementation uses English translation fields; the user has not separately decided future explanation-language support.

These choices document intended behavior, not a newly implemented interface. Exhaustiveness of AI-generated meanings remains unverified. See the [orchestrator guide](orchestrator.md) for the separate completion gap.
