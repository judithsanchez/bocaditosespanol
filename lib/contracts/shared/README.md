# shared

Shared primitives, state enums and lexical keys

[All contracts](../README.md)

| File | Schema / helper | Type |
| --- | --- | --- |
| [assessment.ts](assessment.ts) | `assessmentSchema` | `Assessment` |
| [completion-state.ts](completion-state.ts) | `completionStateSchema` | `CompletionState` |
| [count.ts](count.ts) | `count` | `Count` |
| [coverage-state.ts](coverage-state.ts) | `coverageStateSchema` | `CoverageState` |
| [decision-state.ts](decision-state.ts) | `decisionStateSchema` | `DecisionState` |
| [enrichment-stage.ts](enrichment-stage.ts) | `enrichmentStageSchema` | `EnrichmentStage` |
| [entry-relation-kind.ts](entry-relation-kind.ts) | `entryRelationKindSchema` | `EntryRelationKind` |
| [formation-kind.ts](formation-kind.ts) | `formationKindSchema` | `FormationKind` |
| [geographic-scope.ts](geographic-scope.ts) | `geographicScopeSchema` | `GeographicScope` |
| [id.ts](id.ts) | `id` | `Id` |
| [is-selected.ts](is-selected.ts) | `isSelected` | — |
| [lexical-key.ts](lexical-key.ts) | `lexicalKey` | — |
| [owner-override.ts](owner-override.ts) | `ownerOverrideSchema` | `OwnerOverride` |
| [region-kind.ts](region-kind.ts) | `regionKindSchema` | `RegionKind` |
| [register-code.ts](register-code.ts) | `registerCodeSchema` | `RegisterCode` |
| [selection.ts](selection.ts) | `selectionSchema` | `Selection` |
| [source-kind.ts](source-kind.ts) | `sourceKindSchema` | `SourceKind` |
| [text.ts](text.ts) | `text` | `Text` |
| [unique-ids.ts](unique-ids.ts) | `uniqueIds` | `UniqueIds` |
| [variant-kind.ts](variant-kind.ts) | `variantKindSchema` | `VariantKind` |
| [version.ts](version.ts) | `version` | `Version` |

`index.ts` re-exports this folder; implementation files import specific modules.

[canonical-spelling.ts](canonical-spelling.ts) validates lowercase NFC lexical identity for dictionary writes; occurrence spelling remains temporary and case-preserving.
