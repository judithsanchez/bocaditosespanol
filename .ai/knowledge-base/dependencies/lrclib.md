# LRCLIB

Checked 2026-12-01. Used in the standalone prototype; not integrated into the project core. Free anonymous reads; no API key required.

Selected for the current personal project on 2026-12-01; see the [provider and retention decision](../decisions/lyric-retention.md). Prototype observations below do not describe the planned localStorage excerpt cache.

## API use

- `GET https://lrclib.net/api/v2/search`: metadata and availability flags; beta, maximum 20 results, no pagination. `q` overrides structured filters.
- `GET /api/get/{id}`: fetch the selected record once per session. `syncedLyrics` supplies line timing; `plainLyrics` supplies text. `hasWordSync` and `lyricsfile` describe optional word timing.
- Alternative `/api/get`: artist/title matching with optional album/duration; documented duration tolerance ±2 seconds. No YouTube-ID lookup.

## Rate limits

| Client | Published approximate requests/minute |
| --- | --- |
| Generic | 45/IP |
| Identified application | 90/IP |
| Registered browser app | 180/IP plus 6,000/app |
| Registered server app | 6,000/app |

Limits may change. **Documentation conflict:** the developer portal says registration currently adds no extra limits; registered allowances are unverified. Identify browser requests with `Lrclib-Client`; CORS is supported. Honor `Retry-After` on 429/503, debounce search, and send sequential requests. Responses are not always JSON. Optional `Lrclib-App-Id` is public; `Lrclib-Api-Key` must remain server-side.

## Verified behavior and limitations

- SAOKO records `155664` (138 s) and `32106875` (141 s) returned identical 53-line text/timing sequences. Word timing is advertised; the demo uses line timing only.
- Live fetch, word selection, hide/reveal, cue navigation and session clearing worked. Lyrics remain in memory; no bundled text, database, browser storage or lyric logging.
- Missing lyrics/timestamps and duplicate recordings require fallback. Duration/title matches do not establish synchronization. No uptime guarantee established.
- Fetch once per song session; [YouTube player time](youtube.md) drives highlighting without further lyric requests.

Sources: [API documentation](https://lrclib.net/docs.txt), [developer portal](https://lrclib.net/developers), [experimental evidence](../../research/youtube-synchronized-lyrics.md).
