# Feature inventory

Evidence: source inspected on 2026-11-30 during [frontend removal](../tasks/remove-frontend.md). Source presence does not establish successful execution.

| Capability | Retained implementation | Limits |
| --- | --- | --- |
| Content enrichment | [Pipeline](../../lib/pipelines/ContentProcessingPipeline.ts) and steps for sentences, senses, cognates, slang, grammar | Existing type and test failures; live AI not exercised |
| JSON reading and persistence | [Services](../../lib/services/) | Configured local/remote sources; writes not exercised |
| Content models | [Types](../../lib/types/) for songs, book excerpts, video transcripts, tokens and sentences | Models do not establish finished user experiences |
| Saved data | [JSON files](../../docs/data/) | Preserved unchanged; no migration |

The song catalogue, video player, sentence modes, token UI, answer comparison UI, and API routes have been removed. They remain historical features in Git history. There is no current user-facing application or replacement command-line interface. Public hosting remains [paused](hosting.md).
