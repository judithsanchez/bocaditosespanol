# Separate translation workflows and retention

Accepted by the owner on 2026-12-05. Product/design decision only; no schema, migration, writer, browser cache or admin integration implemented by this update.

## Independent paths

Owner correction, 2026-12-06: song processing includes translation automatically, alongside token enrichment when possible. Both dev and admin selects GPT-6.2 Astra low and admin database persistence. Other runtime combinations use the selected API model (Sonnet 5.5), with no translation database writes. This supersedes the original separate-trigger decision.

| Path | Execution | Display | Retention |
| --- | --- | --- | --- |
| User translation | Provider API | Song excerpts for now | Contextual and literal translations cached in that user's browser localStorage; no durable server translation cache |
| Admin translation | Headless installed AI tool using the owner's current supported subscription | Full song permitted | Original lyrics and contextual/literal translations persisted in admin-only database records |

User translation request scope (excerpt-only versus broader processing) is still undecided; excerpt display does not settle processing scope. Browser-cache duration, expiry/invalidation, size and clearing policy remain undecided. localStorage needs explicit expiry logic. Transient request/response memory is unavoidable; the user path does not use a server memory cache as its retention strategy.

## Admin history and isolation

Keep every admin run separately, with provider/tool, model, effort, prompt/schema version, date, validation status and available usage/timing metadata. Associate each run with the exact source lyric revision used, preserving sentence correspondence. Corrections and reruns must not overwrite previous comparison runs. Concrete tables and revision strategy remain to be designed.

Admin lyrics and translations must never be served to normal users, including through shared caches, fallback lookups, catalogue payloads or user translation endpoints. Enforce access server-side, not merely by hiding UI controls. User requests continue through their own API path. No automatic promotion of admin translations into user content is approved.

Admin persistence is a scoped exception, not permission to retain source-bearing diagnostic logs, credentials or full CLI transcripts. Independent dictionary facts retain their own reconciliation/publication rules. Headless model execution still uses cloud inference; subscription support must be checked for the selected tool.

## Superseded rules and remaining work

This decision supersedes D16's prohibition on browser translation caching and the blanket prohibition on server lyric/translation persistence **only for admin records**. It also supersedes the proposed memory-only admin-preview behavior. Existing comparison tools remain memory-only until explicitly changed; this decision does not retroactively save their outputs.

Learner excerpt display, no saved learner progress and independent dictionary rules remain unchanged. This records product intent, not a new legal finding; prior research is historical evidence rather than an assessment of this revised storage scope.

Implementation work: design separate admin run/source contracts and Prisma models, authenticated admin access and serialization boundaries, local runner integration, and user browser-cache policy. Keep runtime validation shared for translation shape while separating storage projections by audience.

Related: [storage](../storage.md), [local admin tooling](../local-ai-preview.md), [historical retention decision](lyric-retention.md), [orchestrator](../orchestrator.md).

## Local implementation — 2026-12-05

The [admin translation CLI](../../../tools/admin-translation/README.md) now uses Astra 6.2 low with native structured outputs and writes immutable source revisions plus append-only run snapshots to local PostgreSQL. Shared translation-v2 output adds nullable useful sentence explanations, distinct from input context and uncertainty flags. User/API shape shares the field; browser cache envelope is version 2. User endpoints/storage and deployed admin authentication remain future work. The original implementation-pending statements above describe the decision date, not current local capabilities.

Verified 2026-12-05: native translation-v2 Astra low run persisted and read back for all 76 sentences, including 30 contextExplanation values. Six uncertainty flags keep the run NEEDS_REVIEW; neither translation is missing. Admin snapshots fail the user response contract. See [completed task](../../tasks/admin-translation-explanations.md).

The [local read API](../../../lib/api/README.md), verified 2026-12-05, now exposes revision/run history and paginated saved activity on a separate loopback admin listener. Learner reads have no route to this history. No public authentication, login or learner translation endpoint was added.

## Automatic processing correction — 2026-12-06

LRCLIB admin song processing now invokes translation against its saved revision and waits for both branches. The API-only executor has no database dependency; public learner processing endpoints remain unimplemented. Raw pasted-text lexical diagnostics remain outside song persistence. See [correction task](../../tasks/automatic-song-translation.md) for recovery and validation evidence.
