# Word-level evidence and AI estimates

Recorded 2026-12-04 at the owner's request. **ELELex evidence implemented for local inspection; level calibration and AI execution remain pending; conservative English proxy candidates implemented 2026-12-05.** The categorical AI enums now have strict Zod contracts and inferred types; they do not assign levels or change the curriculum. No Prisma vocabulary model/migration is implemented.

## Intended behavior

Estimate how familiar/useful a word may be for a learner using Spanish evidence first, English evidence as a labeled fallback, and a small AI estimate for gaps or conflicting evidence. Keep three separate concepts:

- **Commonness:** how often a Spanish word/meaning is encountered, with region/register scope.
- **Vocabulary level:** estimated learner stage for that lexical meaning.
- **Grammar level:** difficulty of a particular grammatical form or construction; assessed separately.

Attach reusable lexical assessments to lemma + part of speech, and to a meaning when the evidence supports that distinction. Do not invent sense-level precision from a lemma-only source. A temporary song occurrence links to possible entries; contextual selection remains separate. For example, evidence for the adverb `fuera` cannot grade the verb form of `ser` or `ir`.

## Proposed evidence flow

1. Look up Spanish ELELex frequencies/document counts by lemma and POS. Retain the distribution rather than treating the largest value as the word's level. Consider a broader Spanish usage corpus later; none selected yet.
2. Where useful, consult English EFLLex, English Vocabulary Profile or Oxford vocabulary levels through a supported translation/POS/meaning match. Label this **English proxy**; never silently copy its level to Spanish.
3. Ask AI for an estimate only for missing/conflicting evidence; batch independent entries or include the fields in an already-needed enrichment request. Supply the relevant source evidence and regional/register information.
4. Keep measured evidence, derived estimates and AI judgments separately, with source/version, assessment date, method and model/prompt version where applicable. Proposed reuse across songs must respect the existing [storage boundary](storage.md); no source sentences or occurrence positions in the permanent assessment.

## Small AI enums

```ts
type AiCommonnessEstimate =
  | 'VERY_COMMON'
  | 'COMMON'
  | 'LESS_COMMON'
  | 'RARE'
  | 'UNKNOWN';

type AiVocabularyLevelEstimate =
  | 'BEGINNER'
  | 'INTERMEDIATE'
  | 'ADVANCED'
  | 'UNKNOWN';
```

The second enum is a separate optional learner-level guess, not a conversion from commonness or a confirmed CEFR classification. Include a short rationale, region/register scope and review flag. No invented corpus counts, percentages or supposedly calibrated confidence scores. Missing source data stays unknown unless an explicitly labeled estimate is available.

## Before assigning levels

Evaluate a small owner-reviewed sample containing common/rare words, regional usage and ambiguous meanings. Compare English proxies and AI estimates against available Spanish evidence. Define category boundaries, evidence thresholds and conflict handling before using estimates to filter learner content. Final level scale, CEFR mappings and UI behavior remain open under [product intent](product-intent.md).

Sources, executed checks, licensing and limitations: [vocabulary-level resource investigation](../research/vocabulary-level-resources.md). [Integration task](../tasks/vocabulary-evidence-integration.md) and [contracts](../../lib/contracts/vocabulary/README.md) record the implemented ELELex step. The original integration did not add AI or English proxies. The 2026-12-05 fallback below adds candidates only. The owner confirmed the project is noncommercial on 2026-12-04; retain source attribution and CC BY-NC-SA 4.0 metadata.

## English fallback implemented — 2026-12-05

[Fallback task](../tasks/english-vocabulary-fallback.md): EnglishVocabularyService wraps ELELex within enrichVocabulary. Only NOT_FOUND Spanish lemma/POS targets are eligible. Whole Kaikki lexical glosses match exact EFLLex lemma/POS; no substring or definition-word extraction, synonym splitting, or inferred translation. Distinct source senses remain distinct candidate evidence. No English frequency is copied into Spanish measurements or converted into a Spanish level. Source failure does not masquerade as a Spanish miss. Zod validates raw rows, mapped candidates and exact missing-target coverage. UI presents English tables separately; no database migration/writer or AI call.
