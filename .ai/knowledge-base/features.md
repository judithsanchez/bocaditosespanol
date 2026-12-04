# Feature inventory

Verified 2026-12-03 during [legacy cleanup](../tasks/legacy-cleanup-unit-tests.md). Offline unit tests establish mechanical behavior, not linguistic quality or live provider integration.

| Capability | Retained implementation | Limits |
| --- | --- | --- |
| Song preparation | [Song coordinator](../../lib/pipelines/song/README.md), canonical contracts, dictionary reuse, selection/counting and memory reuse | 78 passing unit tests; linguistic recognition and provider/database adapters pending |
| Legacy enrichment | Six retained AI steps; [old coordinator retired](../../lib/pipelines/ContentProcessingPipeline.md) | Existing type/test failures; not connected to replacement |
| JSON reading and persistence | [Services](../../lib/services/) | Configured local/remote sources; writes not exercised |
| Content models | [Types](../../lib/types/) for songs, book excerpts, video transcripts, tokens and sentences | Models do not establish finished user experiences |
| Saved data | [JSON files](../../docs/data/) | Preserved unchanged; no migration |

The song catalogue, video player, sentence modes, token UI, answer comparison UI, and API routes have been removed. They remain historical features in Git history. There is no current user-facing application or replacement command-line interface. Public hosting remains [paused](hosting.md).
