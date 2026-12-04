# Retired content pipeline

Retired on 2026-12-03. Use [`SongOrchestrator`](song/README.md), exported under `songProcessing` from `lib/index.ts`. The old `ContentProcessingPipeline.processText()` API is removed; there is no compatibility wrapper or automatic provider call.

| Removed implementation | Replacement |
| --- | --- |
| `ContentProcessingPipeline`, generic `Pipeline`, `ContentAssembly` | Separate catalogue/lesson planning and validated completion in `SongOrchestrator` |
| `SentenceFormatterStep`, `TokenIdentificationStep`, `TokenFactory` | Source-preserving preparation and tokenization, `DictionaryIndex`, missing-work plans |
| `PipelineSession` | Bounded `MemoryWorkCache` and batch accumulation |
| Unused vocabulary-membership index and stage validators | Accepted dictionary snapshots and canonical Zod contracts |

The public barrel exposes the new processing and contract namespaces. Legacy content/grammar/POS types are no longer exported there; unreplaced internal code still imports its legacy types directly.

## Remaining legacy code

The six AI enrichers under `steps/`, their factories/providers/batching helpers, and JSON read/write services remain because their replacements are not integrated. Their shared context lives in `lib/types/legacyProcessing.ts`; this does not connect them to the new coordinator. Historical data remains unchanged. The previously recorded test/type failures were repaired on 2026-12-04; green offline checks do not establish live AI/schema compatibility.

Future adapters must supply evaluated linguistic recognition, lexical reconciliation, translations and insights through the new contracts. Database writers and live source retrieval also remain pending. Remove each legacy dependency when its replacement is verified; do not silently substitute pending plans for ready lessons.

## Verification and history

Run `npm run test:song` and `npm run typecheck:song` for the replacement. Run `npm test -- --runInBand` and `npm run typecheck` for the entire retained repository. The focused and full checks pass as of 2026-12-04. See the [cleanup task](../../.ai/tasks/legacy-cleanup-unit-tests.md).

The old coordinator's behavior and replay evidence are historical in the [earlier refactor task](../../.ai/tasks/orchestrator-efficiency.md) and Git history. They are not a current callable API.
