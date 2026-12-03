# Sentence learning insights

Product direction confirmed on 2026-12-01. Source inspected on the same date; no AI job or evaluation was run. These guidelines describe intended behavior, not an updated prompt.

## Audience and purpose

Serve a mix of learner levels, including beginners and intermediate learners. Explain something useful for understanding or reusing the Spanish. Clarified 2026-12-02: learners select a level, and the level/activity should influence the excerpts, grammar focus and word information offered. The same song can support different focuses. Exact level labels, curriculum mappings and presentation are deferred; this does not require personalized AI generation. See [core product intent](product-intent.md).

## Agreed guidelines

- Include basic grammar when it matters; simple explanations can still be useful.
- Keep explanations brief and avoid merely repeating the translation.
- Explain relevant grammar, expressions, usage, or cultural context where they help understanding.
- Allow no insight when there is nothing useful to add; do not manufacture an explanation for every sentence.
- Distinguish uncertain sentence interpretations from facts, especially for poetic or ambiguous lyrics. For word details, D40/D41 disable only words lacking a supported English dictionary meaning or known POS. Unresolved optional grammar or an unselected contextual sense does not itself disable the word; do not present tentative analysis as established fact.

These guidelines should inform future prompts and eval criteria. Exact output format, length limits, and evaluation thresholds remain open. Sentence-derived insights remain subject to the [lyric retention decision](decisions/lyric-retention.md).

## Translation guidance

Confirmed on 2026-12-01: retain both natural/contextual and literal English translations, clearly labeled. Use the natural translation as the main explanation of meaning, with the literal version available for comparison to reveal Spanish structure. A literal rendering must not be presented as normal English. Do not give falsely certain interpretations of ambiguous lyrics.

Confirmed D16: literal/natural sentence translations remain in process/activity memory only and are not durably stored, including in browser translation caches. Source-excerpt caching is a separate narrowly accepted exception. [D15/D16](decisions/classification-first-enrichment.md) also records the revised proposal for tool-first classification with contextual AI help alongside sentence translation; current prompts and runtime remain unchanged.

For example, `Tengo veinte años` can be compared as literal `I have twenty years` and natural `I'm twenty years old`. This is an illustrative language example, not a stored lyric. The [translation prompt](../../lib/factories/ContentInstructionsFactory.ts) already requests both kinds; the agreed presentation and quality guidelines are future product behavior, not a newly implemented interface or verified translation quality.

## Meaningful learning units

Confirmed on 2026-12-01: use coherent sentences or complete thoughts as learning units so translations express the relevant idea. Lyric line breaks and timestamps must not dictate boundaries. Combine fragments belonging to a thought without inventing missing words or rewriting source wording. Where lyrics intentionally use incomplete phrases, preserve a meaningful phrase rather than force a grammatical sentence.

Sentence-derived units, translations, and insights are temporary learning material subject to the [retention decision](decisions/lyric-retention.md), not persistent dictionary entries. Independently enriched words and expressions remain the reusable dictionary assets.

Basic splitting and tokenization can be deterministic, but identifying coherent thoughts in loosely punctuated lyrics may need AI. Whether grouping is combined with translation or performed separately remains undecided. Do not assume the future meaningful-unit step is AI-free merely because the current formatter is deterministic.

The [current formatter](../../lib/pipelines/steps/SentenceFormatterStep.ts) lowercases text, collapses whitespace and line breaks, and splits on sentence-ending punctuation. It does not establish the intended semantic grouping. No segmentation changes or AI experiments were performed for this decision.

## Context-aware analysis

Word/token processing also requires the original containing sentence and an identified target occurrence as standard input, including when AI is used for word analysis or enrichment. Canonical lemmas supplement that input rather than replace it. See the accepted [contextual word-processing decision](decisions/contextual-word-processing.md) for the separate temporary-input and persistent-dictionary boundaries. This is future process behavior, not a changed prompt or implemented schema.

Confirmed on 2026-12-01: translate and explain each meaningful unit using relevant surrounding context available within the permitted material. Keep each explanation understandable on its own. Preserve source order and contextual relationships during analysis; deduplication and batching must not remove context needed to interpret a unit. Repeated wording must not automatically be assumed to have identical meaning in different contexts.

Supply relevant known song and language metadata when asking AI to account for dialect or usage. Do not infer a regional interpretation solely from an artist's identity or manufacture missing context. Mark unresolved ambiguity rather than assert an unsupported meaning.

Form coherent learning units before, or together with, translation. Fixed input fragments must not constrain the result to meaningless pieces. The choice of separate versus combined AI steps and batching strategy remains an implementation decision. Context and generated sentence material remain subject to the retention policy; this requirement does not authorize additional persistence or access to unrestricted lyrics.

## Current implementation: supporting evidence only

The [translation prompt](../../lib/factories/ContentInstructionsFactory.ts) already requests contextual translation and consideration of dialect; contextual translation is not a missing concept. However, the [translation step](../../lib/pipelines/steps/SentenceAIEnricherSteps.ts) sends five deduplicated sentences per batch without explicitly supplying song/language metadata or a separate surrounding-context window. The prompt requires the same sentence count and order with other fields unchanged, so it does not establish semantic regrouping. These are gaps against the intended behavior above, not changes made by this note.

The [insight prompt](../../lib/factories/SentencesInstructionsFactory.ts) emphasizes non-obvious grammar, idioms, and cultural references and discourages basic vocabulary or grammar without added value. Its emphasis may underserve beginners; future revisions should follow the agreed mixed-level guidelines above. The [enrichment step](../../lib/pipelines/steps/SentenceLearningInsightsEnricherStep.ts) merges optional insight and difficulty fields into sentences. It has not been verified against these product criteria.

See [dictionary evolution](dictionary-evolution.md) for activity readiness: completing the insight analysis does not mean every sentence must receive an insight.
