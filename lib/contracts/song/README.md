# song

Song metadata, word selection and grammar aggregates

[All contracts](../README.md)

| File | Schema / helper | Type |
| --- | --- | --- |
| [artist-input.ts](artist-input.ts) | `artistInputSchema` | `ArtistInput` |
| [automatic-word-selection.ts](automatic-word-selection.ts) | `automaticWordSelectionSchema` | `AutomaticWordSelection` |
| [counting-policy.ts](counting-policy.ts) | `countingPolicySchema` | `CountingPolicy` |
| [grammar-aggregate-version.ts](grammar-aggregate-version.ts) | `GRAMMAR_AGGREGATE_VERSION` | — |
| [grammar-aggregate.ts](grammar-aggregate.ts) | `grammarAggregateSchema` | `GrammarAggregate` |
| [grammar-summary.ts](grammar-summary.ts) | `grammarSummarySchema` | `GrammarSummary` |
| [grammar-topic-code.ts](grammar-topic-code.ts) | `grammarTopicCodeSchema` | `GrammarTopicCode` |
| [grammar-topic-result.ts](grammar-topic-result.ts) | `grammarTopicResultSchema` | `GrammarTopicResult` |
| [grammar-topic-state.ts](grammar-topic-state.ts) | `grammarTopicStateSchema` | `GrammarTopicState` |
| [owner-sense-adjustment.ts](owner-sense-adjustment.ts) | `ownerSenseAdjustmentSchema` | `OwnerSenseAdjustment` |
| [owner-word-adjustment.ts](owner-word-adjustment.ts) | `ownerWordAdjustmentSchema` | `OwnerWordAdjustment` |
| [response-artist.ts](response-artist.ts) | `songResponseArtistsSchema` | `SongResponseArtists` |
| [response-vocabulary.ts](response-vocabulary.ts) | `songResponseVocabularySchema` | `SongResponseVocabulary` |
| [selected-meaning.ts](selected-meaning.ts) | `selectedMeaningSchema` | `SelectedMeaning` |
| [song-input.ts](song-input.ts) | `songInputSchema` | `SongInput` |
| [song-response.ts](song-response.ts) | `songResponseSchema` | `SongResponse` |
| [song-word-input.ts](song-word-input.ts) | `songWordInputSchema` | `SongWordInput` |
| [stored-word-selection.ts](stored-word-selection.ts) | `storedWordSelectionSchema` | `StoredWordSelection` |
| [to-grammar-summary.ts](to-grammar-summary.ts) | `toGrammarSummary` | — |
| [to-selected-vocabulary.ts](to-selected-vocabulary.ts) | `toSelectedVocabulary` | — |
| [topic-count.ts](topic-count.ts) | `topicCountSchema` | `TopicCount` |
| [topic-evaluation.ts](topic-evaluation.ts) | `topicEvaluationSchema` | `TopicEvaluation` |
| [topic-match.ts](topic-match.ts) | `topicMatchSchema` | `TopicMatch` |

`index.ts` re-exports this folder; implementation files import specific modules.
