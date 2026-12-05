# activity

Transient sentences, word availability, AI analysis results and lesson responses

[All contracts](../README.md)

| File | Schema / helper | Type |
| --- | --- | --- |
| [activity-contract-version.ts](activity-contract-version.ts) | `ACTIVITY_CONTRACT_VERSION` | — |
| [analysis-input.ts](analysis-input.ts) | `activityAnalysisInputSchema` | `ActivityAnalysisInput` |
| [analysis-result.ts](analysis-result.ts) | `activityAnalysisResultSchema` | `ActivityAnalysisResult` |
| [available-word.ts](available-word.ts) | `activityWordTrueSchema` | `ActivityWordTrue` |
| [batch-limits.ts](batch-limits.ts) | `batchLimitsSchema` | `BatchLimits` |
| [insight-difficulty.ts](insight-difficulty.ts) | `sentenceResultLearningInsightDifficultySchema` | `SentenceResultLearningInsightDifficulty` |
| [learning-insight.ts](learning-insight.ts) | `sentenceResultLearningInsightSchema` | `SentenceResultLearningInsight` |
| [lesson-preparation-result.ts](lesson-preparation-result.ts) | `lessonPreparationResultSchema` | `LessonPreparationResult` |
| [lexical-proposal.ts](lexical-proposal.ts) | `lexicalProposalSchema` | `LexicalProposal` |
| [occurrence-interpretation-role.ts](occurrence-interpretation-role.ts) | `occurrenceInterpretationRoleSchema` | `OccurrenceInterpretationRole` |
| [occurrence-interpretation-state.ts](occurrence-interpretation-state.ts) | `occurrenceInterpretationStateSchema` | `OccurrenceInterpretationState` |
| [occurrence-interpretation.ts](occurrence-interpretation.ts) | `occurrenceInterpretationSchema` | `OccurrenceInterpretation` |
| [occurrence.ts](occurrence.ts) | `occurrenceSchema` | `Occurrence` |
| [ready-lesson.ts](ready-lesson.ts) | `lessonPreparationResultReadySchema` | `LessonPreparationResultReady` |
| [response-sentences-interpretation.ts](response-sentences-interpretation.ts) | `activityResponseSentencesInterpretationSchema` | `ActivityResponseSentencesInterpretation` |
| [response.ts](response.ts) | `activityResponseSchema` | `ActivityResponse` |
| [sentence-result-interpretation.ts](sentence-result-interpretation.ts) | `sentenceResultInterpretationSchema` | `SentenceResultInterpretation` |
| [sentence-result.ts](sentence-result.ts) | `sentenceResultSchema` | `SentenceResult` |
| [sentence.ts](sentence.ts) | `sentenceSchema` | `Sentence` |
| [to-activity-response.ts](to-activity-response.ts) | `toActivityResponse` | — |
| [unavailable-lesson.ts](unavailable-lesson.ts) | `lessonPreparationResultUnavailableSchema` | `LessonPreparationResultUnavailable` |
| [unavailable-reason.ts](unavailable-reason.ts) | `lessonPreparationResultUnavailableReasonSchema` | `LessonPreparationResultUnavailableReason` |
| [unavailable-word.ts](unavailable-word.ts) | `activityWordFalseSchema` | `ActivityWordFalse` |
| [validate-activity-result.ts](validate-activity-result.ts) | `validateActivityResult` | — |
| [word-resolution-state.ts](word-resolution-state.ts) | `wordResolutionStateSchema` | `WordResolutionState` |
| [word-resolution.ts](word-resolution.ts) | `wordResolutionSchema` | `WordResolution` |
| [word-span.ts](word-span.ts) | `wordSpan` | — |
| [word.ts](word.ts) | `activityWordSchema` | `ActivityWord` |

`index.ts` re-exports this folder; implementation files import specific modules.
