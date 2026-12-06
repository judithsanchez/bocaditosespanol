# Database read API

Local read-only API for UI integration. No login endpoints, mutations or AI calls. The admin-only LRCLIB search fetches public recording metadata; other routes read the database. Two independent listeners and explicit route registries prevent learner requests from retrieving saved admin content. **This local admin listener has no authentication and must not be exposed through hosting, LAN binding, tunnels or a public reverse proxy.** Production authorization remains separate future work.

## Start

Use Node 20.19.0, `npm ci`, `npm run db:start`, `npm run db:generate`, `npm run db:migrate`, then in separate terminals:

```sh
npm run api:read   # http://127.0.0.1:4327/api/v1
npm run api:admin  # http://127.0.0.1:4328/api/v1/admin
```

The launcher compiles server TypeScript into ignored `logs/read-api/`. Restart after source changes. Ctrl-C drains connections and disconnects Prisma. The existing frontend dev origin `http://127.0.0.1:4326` is allowlisted. Database configuration is project-local and never inherits DATABASE_URL; read sessions use PostgreSQL read-only mode, a five-second statement timeout and bounded connection pool.

- [Learner OpenAPI](http://127.0.0.1:4327/api/v1/openapi.json)
- [Admin OpenAPI](http://127.0.0.1:4328/api/v1/admin/openapi.json)
- [Contracts and inferred types](../contracts/api/README.md)
- [Browser client](client/read-client.ts)

## Resource map

All paths below are relative to the listener's prefix. GET returns JSON; HEAD returns equivalent headers without the body. Admin shares the dictionary resources, but can inspect candidate/rejected records as well. Learner requests always filter accepted entries/senses/variants/formations/relations and accepted relation targets.

| Path | Data and filters |
| --- | --- |
| `/health` | Database readiness; 503 on unavailable database |
| `/songs` | Paged song cards; `q` title search, `artistId`, `topic` with READY positive counts |
| `/songs/{id}` | Song metadata; learner includes supported grammar summary, admin includes draft readiness/counts |
| `/songs/{id}/vocabulary` | Paged selected accepted discovery links for learners; all links and owner selection fields for admin. Not every token |
| `/songs/{id}/grammar` | Learner supported topics; admin full aggregate/statuses; null when absent |
| `/artists` | Paged artist identities; learner includes only catalogue artists |
| `/grammar-topics` | Fixed topic catalogue with labels and counting rules |
| `/dictionary/entries` | Paged lemma search `q`, `partOfSpeech`; admin also `state` |
| `/dictionary/lookup?form=ven` | Paged exact forms and saved colloquial-spelling associations; straight/curly apostrophes normalize for lookup; alternatives stay separate |
| `/dictionary/entries/{id}` | Identity, coverage, enrichment statuses and child counts |
| `/dictionary/entries/{id}/senses` | Paged sense meanings, meaning kind, usage, comparisons and source evidence |
| `/dictionary/entries/{id}/analyses` | Paged written forms with grammar; optional exact `form` |
| `/dictionary/entries/{id}/variants` | Paged accepted aliases (all states for admin) and precise targets |
| `/dictionary/entries/{id}/formations` | Paged formations with grammar and linked senses |
| `/dictionary/entries/{id}/relations` | Paged incoming/outgoing entry links |
| `/dictionary/entries/{id}/evidence` | Paged mapped provenance for entry/children; no raw provider payloads |
| `/regions` | Paged region lookup for usage and variety identifiers |

Admin-only additions:

| Path | Data |
| --- | --- |
| `/dashboard` | Consistent transaction snapshot of dictionary/song/run/review counts |
| `/sense-review` | Paged sense review queue; default CANDIDATE, optional `state`, lemma `q`, POS |
| `/recovery-proposals` | Paged spelling hypotheses; `q`, POS, `state`. Internal context digests omitted |
| `/songs/{id}/sources` | Paged immutable source revision summaries |
| `/sources/{id}` | Explicit full saved lyrics and sentence spans |
| `/songs/{id}/translations` | Paged translation history summaries, model/usage, explanation/flag counts |
| `/translations/{id}` | Validated saved run plus its exact source; includes failed/review statuses truthfully |
| `/songs/{id}/activity` | Sentence page with saved translation, optional explanation, review flags and token dictionary links |

## Pagination and consistency

Collections return `{ items, nextCursor }`. `limit` defaults to 25, maximum 100. `cursor` is the last returned UUID. Order is ascending UUID, **not alphabetical or newest first**; no mutable-offset pagination or COUNT query per page. Empty results are 200 with empty items and null cursor. Restart from the first page when changing filters. Concurrent inserts with earlier UUIDs appear on a refreshed traversal; this is not a frozen collection snapshot.

Activity uses `limit` (default 10, maximum 25) and `offset` (default 0) over an immutable revision. First request selects the newest source revision and that revision's newest translation run, even if the run failed. It never silently falls back to an older successful run. The response returns `sourceRevisionId`, `runId`, `translationStatus`, `totalSentences`, `nextOffset` and `sentences`. Pass the returned revision and run IDs on subsequent pages so newly saved runs cannot mix with the current view. A supplied run must belong to that song and revision; otherwise 404. With no run, translation is null and status NOT_RUN. Missing source is 409 NOT_READY.

Explicit source/run detail endpoints intentionally return the whole saved immutable document; list endpoints omit document content. Activity performs a bounded page lookup, preserving original capitalization and UTF-16 offsets while lookup forms are canonical lowercase. `entryIds` are dictionary **alternatives**, not contextual decisions or proof of complete coverage. A token without matches has an empty list. Shared [word resolution](../database/word-links.ts) also follows saved lexical COLLOQUIAL_SPELLING associations, matching the associated standard form plus its recorded lemma and part of speech. Admin activity exposes association state and can display candidates; learner reads and database-first reuse follow only ACCEPTED associations. Accepted target entries/senses remain the source of meanings. Names, possible typos, rejected proposals and fuzzy similarity are not automatically resolved. No processing or approval is triggered by a read.

## UI interaction

Load cards first. On selection, load activity pages (admin) or the appropriate future transient learner lesson workflow. Load dictionary senses on a word selection; fetch paradigms/variants/evidence only when that panel is needed. Cache independent dictionary DTOs in UI memory if useful; invalidate/refetch after explicit future writes. Never put saved admin lyrics/translations into a shared learner cache.

```ts
import { createAdminReadClient, ApiRequestError } from '../../lib/api/client/read-client';
const api = createAdminReadClient();
const controller = new AbortController();
const options = { signal: controller.signal };
const songs = await api.read('songs', {}, { limit: 25 }, options);
const songId = songs.items[0]?.id;
if (songId) {
  const activity = await api.read('activity', { id: songId }, { limit: 10 }, options);
  if (activity.nextOffset !== null) {
    await api.read('activity', { id: songId }, {
      limit: 10,
      offset: activity.nextOffset,
      sourceRevisionId: activity.sourceRevisionId,
      ...(activity.runId ? { runId: activity.runId } : {}),
    }, options);
  }
}
// Cancel on navigation or when a newer search replaces this request.
controller.abort();
```

Both clients validate requests locally and responses on arrival, omit credentials, reject redirects, support AbortSignal and a 15-second default timeout. Use a request-generation guard in the view in addition to cancellation so stale responses cannot replace a newer selection. ApiRequestError exposes HTTP status, stable code and requestId. Never render translations or meanings using unsanitized innerHTML; render strings as text. No automatic retry, persistent browser cache, AI call or writes occur in the client.

The learner client is created with `createLearnerReadClient()` and cannot name admin-only operations. The existing frontend now consumes the local admin client directly; see its [guide](../../frontend/README.md). For a future learner UI, SongResponse can be assembled from song detail plus all selected vocabulary pages; AdminActivity deliberately has its own contract because it has full lyrics, nullable translations and review flags. Do not disguise it as a learner ActivityResponse or invent a learner level for explanation notes.

## Errors and HTTP behavior

Errors are `{error:{code,message,requestId}}`. 400 invalid/duplicate/unknown query or path parameters; 403 untrusted Host/Origin; 404 absent/not-visible resource; 405 non-read method; 409 required saved content not ready; 429 local capacity; 500 output-validation/internal error; 503 database unavailable. No stack, SQL, credentials or private content is returned. 429/503 provide Retry-After. Every response provides X-Request-Id, Cache-Control: no-store and nosniff. Content-free logs contain request ID, route key, status and duration only.

Exact loopback Host and browser-origin checks reject DNS rebinding/cross-site access. CORS is an allowlist, not authentication. The same local machine user can explicitly call admin routes. Bound header/URL sizes, a ten-second response deadline, request/header timeouts, eight active requests and 1,200 requests/minute per listener prevent accidental request floods. OPTIONS supports GET/HEAD preflight. No cookies, login, CSRF token, write handler, production deployment or public authorization mechanism is introduced.

## Current data limitations

Song titles and artist display credits are imported from the same LRCLIB record as the lyrics. The saved song now has its LRCLIB title and artist but no selected YouTube ID, so it remains an admin draft. Catalogue readiness here means those metadata prerequisites, not a new publication workflow. Grammar aggregates, selected song vocabulary, regional usage and accepted variants/relations may be empty because no corresponding records were written. Empty is not evidence that a language feature does not exist. Optional frequency data is not stored in these models and is not invented by this API. Schema-valid AI output can still need human review.

Recovery: start the local database and restart the read process; reads never rerun enrichment. Stop the new servers to roll back API availability without changing DB content. Keep private PostgreSQL state intact. No new database migration is required by this read API.

Association verification, 2026-12-05: owner-confirmed vola’o → volado resolves to the adjective in admin and learner lookup, with original activity text preserved. Remaining candidate associations appear only in admin reads. This supplies learner dictionary resolution; no learner full-lyrics endpoint or learner frontend deployment was added.

Admin-only `GET /lrclib/search?q=...` accepts 3–120 characters and returns at most 20 validated metadata records plus `savedSongId`. See the [admin panel](../../frontend/README.md#lrclib-selection-panel) for cache and request limits. Lyrics are excluded. Source failures return 503; upstream throttling or a full queue returns 429 with Retry-After.


Activity timing (2026-12-06): `timing` is nullable `{provider: "LRCLIB", cues: [{startSeconds, sentenceId}]}` validated by lyricTimingSchema. Null sentence IDs represent blank LRC cues. The exact source revision owns the timing; reads perform no provider requests. AdminLyricTiming is separate from immutable lyrics and translations.

Meaning curation and recorded tokens (2026-12-06): normal sense collections omit deleted senses/translations and empty senses. UUID cursor traversal remains unchanged; consumers sort the complete collection by displayOrder for presentation. Activity words now include nullable `recordedToken` from the latest saved token run for the exact source revision and occurrence offsets. Component analyses resolve accepted lemma/POS entries for contractions such as al/del; this does not invent a standalone dictionary entry or contextual sense choice. Definition/translation mutations are on the existing local runner's `/dictionary/meanings`, not these read-only listeners; see the runner guide.

Reusable component groups (2026-12-06) supersede the activity-only snapshot join described above. Both listeners expose GET `/dictionary/decompositions?form=al`: ordered components with exact entry IDs, and explicit grouping/state. Learner output includes only accepted groups whose component entries remain accepted; admin can inspect candidates separately. `/dictionary/lookup` also returns accepted component entries; clients must use the group endpoint to distinguish components from alternative identities. Admin activity has a `decompositions` field populated by the shared dictionary resolver, independent of token-run availability. `recordedToken` remains optional historical metadata only. The old per-song component resolution code was removed. No learner source history is exposed.
