# Local admin song catalogue and activity

Owner-confirmed admin UI, connected to the local database on 2026-12-05. TypeScript, Vite and plain CSS preserve the [approved design](../docs/design/ui/song-activity.md), tokens and original logo. The runnable frontend contains no synthetic song fixtures or mock fallback. The frozen HTML design reference remains historical documentation.

## Run

Use Node 20.19.0 (`.nvmrc`) and the root npm lockfile. With the existing local database configured, run:

```sh
npm run db:start
npm run api:admin
# In another terminal:
npm run dev
```

Open <http://127.0.0.1:4326/>. Use that exact loopback origin for the admin API's allowlist. First-time database installation is documented in the [database guide](../lib/database/README.md). Stop your commands with Ctrl-C. `npm run build` creates ignored `dist/frontend/`; `npm run preview` serves it on 4326 after stopping the dev server and still needs the admin API.

## Data flow

[song-source.ts](data/song-source.ts) uses [createAdminReadClient](../lib/api/client/read-client.ts) on loopback 4328. Requests and responses are validated through canonical Zod contracts. Prisma and server modules never enter the browser. Domain types come from the shared API schemas, including AdminSong and AdminActivity; saved admin activity is not converted into a learner contract.

| UI | Admin read |
| --- | --- |
| Catalogue, including drafts | `/api/v1/admin/songs`, following every cursor |
| Sentence, Translation, Literal, Context | `/api/v1/admin/songs/{id}/activity`, following all offsets |
| Selected word meanings | `/api/v1/admin/dictionary/entries/{id}` and `/senses`, following every cursor |

Activity pages stay pinned to the first returned source revision and translation run. A run change during an initially untranslated load is rejected rather than mixing pages. All sentences load before opening the activity, so arrows and the counter cover the full saved revision. Natural and literal translations can be absent independently; their switches are disabled when missing. Context uses the saved optional explanation directly, without inventing a learner level. Empty songs, missing source revisions and API/database failures show explicit states and never demo data.

Tokens with exact dictionary links or saved colloquial-spelling associations to accepted entries are tappable. The original spelling remains in the sentence; associated bubbles show original → standard form, with “suggested” for unconfirmed admin associations. On selection, accepted senses are fetched and displayed one per bubble page. These are dictionary alternatives, not a contextually selected meaning; AI candidate senses are not presented as accepted meanings. Candidate spelling associations are distinct from candidate meanings. Read errors can be retried by reopening the word. Resolved entries are cached only for the current activity and cleared on departure. Requests are aborted on route changes or bubble dismissal; request-generation guards prevent stale responses from reopening a closed bubble or replacing a newer screen.

This local admin view reads saved content without starting providers, AI processing or writes. No browser storage, credentials or persistent browser cache is used. Review flags and run status remain in the canonical response; this reading screen is not a translation approval workflow. The API is local-only and has no production authentication. No hosting is introduced.

## Navigation and interaction

Optional video, approved 2026-12-06: a valid saved `youtubeVideoId` adds a native privacy-enhanced YouTube iframe above the lyric. Video, lyric and visible support center together and recenter on toggle changes. No ID (or an invalid ID) means no iframe or extra spacing, preserving the original text-only activity. The player persists across sentence/support changes, does not autoplay and is not synchronized to sentences. It uses the full reading width, a 28px gap to the lyric and at least 200px height. The existing space-needed fallback measures the entire group. A valid ID does not guarantee that YouTube permits playback; unavailable videos show the native player error. Loading an activity with video contacts YouTube; the local read API still performs no provider requests or writes.

The catalogue uses `#/songs`; each song has a `#/songs/<id>` link. Refresh, browser Back/Forward and the logo return link work without server routes. The asynchronous route revision prevents an older request from replacing a newer selection. Loading, empty catalogue, unknown song and request/validation failure states are present.

Left and Right arrow keys move to the previous and next sentence, stopping at the first/last sentence. Navigation preserves the supporting view and closes any word bubble. Modified arrows and editing controls retain their normal keyboard behavior.

Activity state is in memory: one sentence at a time, one supporting view, initially off and preserved across sentence navigation. Translation and Literal hide markers while words remain tappable, matching the reference. Navigation or changing supporting views closes stale hints. The single nonmodal meaning dialog receives focus and exposes all saved accepted dictionary meanings. Escape, Enter outside a meaning-arrow button, or a click outside the meaning controls dismisses it and restores word focus. A transparent dismissal layer prevents that click from activating a control underneath. Word meanings use previous/next arrows, one saved sense per page. Clicking those arrows or activating them with Enter/Space keeps the bubble open. Left/Right browse meanings while the bubble is open. Tab enters the meaning controls; leaving them dismisses the bubble, and Shift+Tab from the panel returns to the preceding word/control. Escape and other clicks dismiss and restore word focus. Enter/Space opens a focused word. The dialog has an accessible name, dismissal instructions, a native close action for assistive technology, and a visible keyboard focus indicator.

Keyboard focus uses one shared hand-drawn treatment across links, buttons, switches and the meaning dialog: an open oval for controls and a roomy irregular frame for the meaning dialog. Catalogue links highlight their title and circle only “Read song,” while the whole row remains clickable. Both inherit the theme action color; forced-color mode retains a system outline.

Owner-requested presentation, 2026-12-05: the catalogue header shows only the original logo icon, the theme choices read “Light” and “Dark,” and there is no footer slogan. Placeholder artist labels are omitted from the catalogue and activity; artist metadata remains in the admin response.

Dark is the default. The catalogue's Light/Dark controls change theme for the current page session; reload returns to Dark. No browser storage, theme persistence or learner progress is written.

## Viewport policy

Owner confirmation, 2026-12-05: short sentences, no activity scrolling. The activity uses the dynamic viewport, safe-area insets and the approved readable text sizes. Content that cannot fit produces an explicit space-needed state rather than clipped text, smaller fonts or splitting the sentence. Normal supported phone layouts show the full sentence and selected supporting block. The catalogue may scroll as its collection grows.

The [integration task](../.ai/tasks/admin-ui-database.md) records live-database verification. The [original UI task](../.ai/tasks/song-activity-frontend.md) records historical mock-era visual checks. No deployment is included.

## LRCLIB selection panel

Open <http://127.0.0.1:4326/admin.html> or use the catalogue’s “Admin” link. Also run `npm run process:song` in another terminal for processing controls. Search needs the admin API; processing uses the existing loopback runner on 4325. Neither startup nor selection invokes AI.

Search by song, artist or album, select a recording, then choose **Process song**. The runner checks the dictionary first and applies its existing targeted local AI flows when needed. Translation remains separate. “Saved” means song metadata exists, not that every analysis is complete. Current progress and a link to detailed results are shown; no new run was executed during panel verification.

Search waits 450ms after typing, cancels stale browser requests and validates results. The server caches metadata only for 10 minutes, at most 100 queries; equivalent simultaneous searches share work. Provider requests are sequential, spaced 300ms apart, timeout after 7 seconds and respect Retry-After. LRCLIB v2 returns at most 20 records without pagination: refine the query for other versions. Search and selection do not persist lyrics or song records.

The runner’s compact `/status` response is validated with shared Zod types. Polling happens only during processing, pauses while the tab is hidden, and refreshes on focus. Explicit submissions carry a UUID idempotency key; the runner remembers the last 100 keys in process memory and rejects overlapping runs. This is not a durable job queue across server restarts. Run output/checkpoints retain the existing private `.local/token-runs` policy. The panel adds no browser storage or dependencies.

The selected recording accepts an optional YouTube URL. Watch, youtu.be, shorts, embed and live links are parsed locally to an 11-character video ID; unrelated hosts and malformed IDs are rejected. Processing persists only the ID in the existing Song.youtubeVideoId field. Blank input preserves an existing ID. Selection and processing make no YouTube request or availability check; opening the reading activity uses the saved ID for the optional embed described above. No Prisma migration is needed.

Search recovery: one automatic retry after the API Retry-After delay, only while the query is still current and the page visible. Further failures require manual retry. Expired wait text is cleared. Timeout and malformed-provider-response messages are distinct; the earlier generic failure could not retrospectively identify its cause. Verified the reported query returned results again on 2026-12-05.

## Per-song processing reviews

Use **Song reviews** from the admin search or open <http://127.0.0.1:4326/review.html>. The inspector shares the website’s dark editorial theme and lists saved analyses per song, with attention/all-word filters, search, dictionary alternatives and sentence occurrences. Saved decisions are shown separately. A live run refreshes the page periodically while visible; idle pages refresh manually or on return.

An owner can mark all occurrences of a written form in that saved song as foreign-language, or link them to an already accepted Spanish dictionary form. Decisions persist in AdminTokenCorrection against exact source spans; they never silently create global dictionary aliases. Counts update immediately. Writes reject stale run IDs, unavailable targets, foreign origins and overlapping processing. No AI call is triggered by review.

AdminTokenRun retains each completed result and occurrence offsets against its immutable admin source revision, independently of the runner’s last-result file. The reading and translation flows remain separate. Existing available snapshots for the three songs were imported; missing history is not invented. Detailed morphology beyond the saved normalized word/entry result remains in the dictionary and older inspector.


Local playback fix, verified 2026-12-06: open the frontend at `http://localhost:4326`. Vite dev/preview redirects document requests from `127.0.0.1:4326` to this named loopback host; browser fragments are preserved. APIs remain bound to 127.0.0.1 and allow the exact localhost frontend origin alongside the previous IP origin. Unrelated origins remain rejected. La Perla returned YouTube error 150 on the IP host with either embed domain; localhost played successfully in Chrome and loaded the player in the in-app browser. Privacy-enhanced embeds remain enabled. This is observed local-origin behavior, not proof of a universal YouTube IP-host restriction.


## Playback-following lyrics

Dev/admin LRCLIB processing now persists exact-text-aligned LRC cue times in AdminLyricTiming, linked to the immutable lyric revision. Existing three songs were backfilled without AI. The admin activity contract includes nullable validated timing; no LRCLIB request occurs when reading. Nonmatching synced text is rejected rather than guessed. Stored cues identify sentences and optional instrumental gaps; no duplicated lyric text.

The official YouTube IFrame API samples playback time every 200ms while playing and visible. Lyrics always follow playback when timing exists; sentence and support change together. Sentence arrows seek to the first known cue. Show video hides or shows the retained player. Hiding pauses playback immediately; showing seeks to the current reading sentence’s first saved cue and waits for Play. If that sentence has no cue, the previous player position is retained. Hidden-player playback events are paused, and sentence arrows do not seek a hidden player. Word lookup pauses video. Route disposal destroys the player and timer; hidden pages and layouts that cannot display the player pause playback. Without timing, ordinary manual reading remains available. Existing static-embed/no-synchronization descriptions above are superseded by this section. LRCLIB timing is not a verified alignment to the selected YouTube recording; offset calibration is not implemented.

Sentence playback controls: Loop repeats the selected sentence from its first cue to the next different sentence/gap cue (or video end). Manual navigation preserves Loop and playback speed. The 0.75× button slows playback; deselecting restores 1×. It stays disabled when that rate is unsupported. Controls use the official player API; hiding the video still pauses playback. Timing alignment and seek precision remain dependent on the selected recording.

## Recorded tokens and dictionary curation (2026-12-06)

Song reviews default to **All words**, with search, saved state/origin, recorded meanings, component analyses and occurrences. Expand **Manage dictionary meanings** for live definitions and individual translations. Move up/down changes priority within the entry or definition; Delete removes it from active reads and Restore reverses that choice. Changes are global to that dictionary entry, including other songs. Candidate meanings remain candidates. The separately labeled recorded processing result is historical and is not rewritten by curation.

Contractions such as `al` previously had no clickable meaning because the saved result contained `a + el` components instead of direct entry IDs. Activity now joins the exact source revision's recorded occurrence and resolves component lemma/POS to accepted dictionary entries. The bubble labels the decomposition and uses current active meanings. Recorded tokens without accepted meanings show their recorded status and a review link. Dictionary meanings are fetched again when a bubble opens so curation is visible without leaving the activity.

The editor requires the existing runner on 4325; activity reads use 4328. No AI is triggered. Verified locally: browser contraction bubble and editor, reversible HTTP mutations, host/origin protection, typechecking, formatting, structural checks and build. Migration `20261206_meaning_curation` adds nullable deletion timestamps only.

### All tokens

Use **All tokens** in the admin search or song-review header, or open `http://localhost:4326/tokens.html`. This song-independent browser lists the distinct union of saved token-run forms, dictionary written forms and lemmas. Search and Load more traverse 50 alphabetically ordered forms at a time. Labels distinguish recorded tokens from dictionary-only forms. Recorded analyses are historical, deduplicated across saved runs with occurrence IDs removed; up to 50 distinct analyses appear, with a truncation notice if needed. Expand component/standard-form editors for contractions and recovered forms. Live meaning edits use the existing shared editor and global dictionary scope. No migration, AI call or song selection is required.

Reusable component relationships (2026-12-06): **Manage dictionary meanings · al** now directly shows `al = a + el` and live component meaning controls. It does not need Recorded analyses or a song selection. Candidate relationships display a candidate label and do not supply live component links. The reading popup uses the same accepted dictionary groups and labels `al = a + el`; original per-song fallback resolution is removed. Historical Recorded analyses remain available separately. Refresh already-open activities after this API-contract update.
