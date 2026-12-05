# Content orchestrator: current product flow

Reviewed 2026-12-04. [`SongOrchestrator`](../../lib/pipelines/song/README.md) is the current coordinator. The old content pipeline, Gemini stages and JSON services have been removed; they do not provide fallback processing.

## Non-AI preparation

1. Prepare source text and preserve exact occurrence spans, spelling marks and reviewed foreign/vocal routing.
2. Analyze eligible written forms with Apertium, expand every discovered lemma/POS through UniMorph and use reverse lookup for forms without a mapped reading.
3. Collect Kaikki source meanings for eligible forms and discovered lemmas. The inspector always supplies this adopted provider; morphology-only callers may omit it explicitly.
4. Validate source correspondence, coverage and projected fields through the shared Zod contracts. Keep alternative readings and unknown/failed states explicit.

`prepareLexicon` returns the source, morphology report, conservative lexical candidates and dictionary evidence. Provider caches reuse independent lexical work in memory. Source-bearing outputs and occurrence links are never written to the independent dictionary by this flow.

## Catalogue and lessons

The coordinator separates advance catalogue analysis from on-demand lessons. Catalogue plans request contextual topic recognition without full-song translations/insights. Validated evaluations yield independent topic statuses and source-free aggregates. Lesson plans select bounded complete sentences from supported focus matches or report that topic recognition is still needed. The [product decisions](product-intent.md) govern topic filters, level and excerpt selection.

`LessonAnalysisAccumulator` accepts validated batches, retains successful work and exposes missing work. Completed activity projection applies independent word readiness and supports bounded in-memory reuse. A plan or a dictionary source lookup does not by itself make a lesson ready.

## Remaining integration

Contextual topic recognition, natural/literal sentence translations, learning insights and accepted dictionary publication remain unimplemented. The [Claude client](../../lib/ai/README.md) supplies direct API/usage infrastructure but is not connected to these steps. No separate legacy AI grammar pass remains.

The [tool-first decision](decisions/classification-first-enrichment.md), [translation/insight guidance](learning-insights.md), [Prisma design](../../docs/design/database/README.md) and [retention policy](storage.md) define the future adapters. Source adoption does not choose a contextual sense, certify exhaustive coverage or convert explanatory glosses into accepted translation equivalents.

Verification: [morphology boundaries](../tasks/morphology-contract-boundaries.md), [Kaikki integration](../tasks/kaikki-flow-integration.md) and [obsolete-project cleanup](../tasks/remove-obsolete-project.md).
