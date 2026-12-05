# preparation

Catalogue/lesson requests, policies and request/result validation

[All contracts](../README.md)

| File | Schema / helper | Type |
| --- | --- | --- |
| [catalogue-failure-reason.ts](catalogue-failure-reason.ts) | `cataloguePreparationResultFailedReasonSchema` | `CataloguePreparationResultFailedReason` |
| [catalogue-filter-match.ts](catalogue-filter-match.ts) | `catalogueFilterMatchSchema` | `CatalogueFilterMatch` |
| [catalogue-filter.ts](catalogue-filter.ts) | `catalogueFilterSchema` | `CatalogueFilter` |
| [catalogue-preparation-request.ts](catalogue-preparation-request.ts) | `cataloguePreparationRequestSchema` | `CataloguePreparationRequest` |
| [catalogue-preparation-result.ts](catalogue-preparation-result.ts) | `cataloguePreparationResultSchema` | `CataloguePreparationResult` |
| [excerpt-policy.ts](excerpt-policy.ts) | `excerptPolicySchema` | `ExcerptPolicy` |
| [failed-catalogue.ts](failed-catalogue.ts) | `cataloguePreparationResultFailedSchema` | `CataloguePreparationResultFailed` |
| [lesson-preparation-request.ts](lesson-preparation-request.ts) | `lessonPreparationRequestSchema` | `LessonPreparationRequest` |
| [matches-catalogue-filter.ts](matches-catalogue-filter.ts) | `matchesCatalogueFilter` | — |
| [matches-topics.ts](matches-topics.ts) | `matchesTopics` | — |
| [prepared-catalogue.ts](prepared-catalogue.ts) | `cataloguePreparationResultPreparedSchema` | `CataloguePreparationResultPrepared` |
| [validate-catalogue-preparation.ts](validate-catalogue-preparation.ts) | `validateCataloguePreparation` | — |
| [validate-prepared-lesson.ts](validate-prepared-lesson.ts) | `validatePreparedLesson` | — |

`index.ts` re-exports this folder; implementation files import specific modules.
