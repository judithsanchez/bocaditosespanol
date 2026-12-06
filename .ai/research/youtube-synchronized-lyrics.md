---
status: complete
created: 2026-11-30
last_checked: 2026-12-06
---

# YouTube links, transcripts, and synchronized lyrics

Latest check, 2026-12-06: excerpt playback capabilities, player restrictions and current activity timing flow, documented below. Earlier rights, client matching and prototype observations retain their individual evidence dates.

## Playing the displayed sentence — 2026-12-06

Scope: analysis only; official documentation and current source inspected. No playback experiment, private database read, application change or implementation decision.

Official documentation checked:

- [IFrame Player API reference](https://developers.google.com/youtube/iframe_api_reference): object-form `loadVideoById`/`cueVideoById` accept `startSeconds` and `endSeconds`; `seekTo` clears a cued endpoint. `getCurrentTime` reports playback time. Seeking can land on a keyframe. Autoplay can be blocked. Errors include unavailable videos (100), disabled embedding (101/150), and missing referrer/client identification (153). Basic embedded playback needs no Data API key.
- [Developer policies, III.I](https://developers.google.com/youtube/terms/developer-policies): prohibit audio/video separation, hidden/background players and interference with advertisements. A visible official audio upload with static artwork can provide a listening-oriented experience through the ordinary video player.
- [Player parameters](https://developers.google.com/youtube/player_parameters): minimum viewport is 200 × 200 pixels; controls need adequate space. `playsinline=1` supports inline iOS playback. The documented `start` behavior can begin roughly two seconds early. Do not promise precisely trimmed audio.

Current local evidence:

- [Song metadata import](../../lib/database/LrclibSongRepository.ts) saves the LRCLIB association and optional YouTube ID. Neither proves recording alignment or successful embedding.
- [Lyric preparation](../../lib/pipelines/song/lrclib.ts) prefers plain lyrics. Its synchronized-text fallback sorts cues and retains text, discarding timestamps.
- [Admin activity contract](../../lib/contracts/api/admin-activity.ts) supplies source character spans, not playback times. [Activity UI](../../frontend/ui/activity.ts) has sentence navigation but no YouTube player.

Recommendation, not accepted design: use one visible player alongside the selected sentence, with deliberate play/replay and automatic endpoint stopping. Changing sentences should stop the old excerpt and prepare the new one. Retain occurrence-specific cue mappings tied to the exact lyric revision and video. Use player time for progress rather than a wall-clock timeout; restore excerpt bounds when replaying/seeking.

Timing remains the main content dependency. A sentence may cross multiple LRC lines or occupy only part of one; repeated choruses need occurrence identities. The next cue can estimate an endpoint, but does not identify the exact end of singing. Review final cues, long gaps and shared-line boundaries. A constant video intro can use an offset; edits or another performance require more alignment. Do not infer exact word timing from line timestamps.

Next investigation if implementation is requested: verify one chosen video's embedding and beginning/middle/end alignment, then assess sentence boundary quality and the visible player's fit in the phone activity. Earlier SAOKO error 150 remains historical evidence, not a fresh result. Revisit before implementation or on API/policy changes.

Product-scope update 2026-12-02: [D38](../knowledge-base/product-intent.md) now allows different excerpt lessons to cumulatively cover a song. Older cumulative-coverage restrictions below describe the previous design. Research evidence and `last_checked` are unchanged; this update is not a reassessment of permissions or legal conclusions.

## Purpose and scope
Can a learner paste a YouTube song URL and receive synchronized lyrics, with no persisted lyrics, free educational access, and only embeddable videos? Documentation research only: no lyric payloads fetched or stored, no API credentials used, no implementation, and no legal clearance established. Complete means the feasibility investigation is complete; coverage, rights and runtime behavior remain unverified.

## Related work
Standalone investigation. The frontend was removed in the [cleanup task](../tasks/remove-frontend.md); this note proposes future behavior and does not restore it.

## Findings and evidence
All sources checked 2026-11-30.

- YouTube Data API v3: [captions.list](https://developers.google.com/youtube/data/reference/rest/v3/captions/list) returns track metadata, not text, requires OAuth, and costs 50 quota units. [captions.download](https://developers.google.com/youtube/data/reference/rest/v3/captions/download) requires video edit permission, costs 200 units and supports timed formats including VTT/SRT. A public link or viewer login is insufficient. These retrieve existing tracks, not an on-demand transcription of arbitrary videos.
- [IFrame API](https://developers.google.com/youtube/iframe_api_reference) supplies playback time, state and seeking; its documented caption controls do not expose transcript text. [Player parameters](https://developers.google.com/youtube/player_parameters) support requesting captions with cc_load_policy and cc_lang_pref. Availability and accuracy still depend on the video. [Automatic caption guidance](https://support.google.com/youtube/answer/6373554) describes recognition failures and recommends review.
- [Video resource](https://developers.google.com/youtube/data/reference/rest/v3/videos) provides status.embeddable, duration and caption availability. Embeddability is not an assurance of playback: policy or rights claims may still block it.
- [LRCLIB documentation](https://lrclib.net/docs.txt): free anonymous API, browser CORS, required client identification and rate limits; lookup by track/artist with album/duration improving matches. Synced LRC can be absent. Optional word timing is described. It does not match YouTube IDs. No blanket lyric copyright license was established from this documentation; optional API authorization is not proof of underlying rights clearance.
- [lyrics.ovh maintainer README](https://github.com/NTag/lyrics.ovh): artist/title lookup returns plain lyrics or 404; documented response has no timing. Multiple lyric sites supply results; no rights clearance established here.
- [LyricFind](https://www.lyricfind.com/) offers licensing; [Lyric Display](https://www.lyricfind.com/products/lyric-display) includes static, line and word timing. No free production agreement or price verified. Musixmatch's official SDK confirms lyric endpoints, but its developer portal could not be opened; current plans and permissions remain unverified. Genius documentation also could not be opened; no recommendation depends on its behavior.
- [YouTube terms](https://www.youtube.com/static?template=terms) limit user content permissions to enabled service features. [Developer policies](https://developers.google.com/youtube/terms/developer-policies) restrict downloading audiovisual content, separating audio, interfering with the player and accessing API data through other technologies. Do not assume transcript scraping or ripping audio for transcription is an approved fallback.
- [US Copyright Office](https://www.copyright.gov/fair-use/): nonprofit education is one fair-use factor, not automatic clearance. The analysis also considers the work, amount and market impact. This is a US example, not a conclusion for Panama, Spain or all users. Applicable jurisdiction and intended lyric display/translation/exercise rights need review.

## Confirmed product requirement
On 2026-11-30 the user confirmed learners must be able to click and manipulate lyrics. Native captions alone therefore do not satisfy the intended product. The source must provide usable text for the interactive interface. Translations and generated exercises remain specific features to define.

## Options and implications
Recommendation, not accepted implementation:
1. Native captions can be a fallback, but cannot satisfy the confirmed clickable/manipulable-lyrics requirement.
2. Interactive lyrics: obtain permission/licensed text, select the exact recording, and verify its alignment with each video. Start with artist-authorized material or a small cleared catalogue.
3. Free technical experiment: evaluate LRCLIB coverage only after resolving permitted use. Technical access, text rights and synchronization are separate requirements.

## Proposed synchronization design
Use video ID plus provider track ID/version as the pairing, not title alone. Ask the learner to confirm artist/version when metadata is ambiguous. An uploader name is not necessarily the recording artist.

Read actual player time to select the active cue. Do not advance lyrics with an independent wall clock: pauses, buffering, seeks and speed changes invalidate it. A constant intro can use videoTime = lyricTime + offset. Cuts or dialogue need segment anchors; another performance may need complete retiming. Line timestamps cannot provide genuine word-level highlighting.

Verify beginning, middle and ending cues and document an agreed tolerance. Recheck on provider revisions or video edits. Reject unsupported combinations rather than silently displaying approximate lyrics as verified. A curated match can be offered for arbitrary links; arbitrary exact synchronization cannot be guaranteed.

## No-persistence design proposal
Interpret no storage as no durable lyric text; displaying text necessarily uses transient memory. Keep text only for the active browser session. Exclude it from localStorage, IndexedDB, service-worker caches, server databases, request/response logs, analytics, error reports, transcripts, Git and backups. Use no-store fetch/response controls where available. Do not send lyrics into the existing persistence/enrichment pipeline. Third-party retention requires separate review.

Possible durable records, if the user agrees: video ID, lyric provider record ID/version, reviewed timing offsets/anchors, rights evidence, verification date and learning progress. Avoid snippets or derived records that reconstruct the song. Provider terms still apply to metadata. This architecture does not itself grant display or translation permission.

## Open questions and useful dead ends
- Which countries and audience govern the planned service? Free access does not establish nonprofit status or a classroom exception.
- Clickable/manipulable lyrics are confirmed. Define the specific transformations, including whether translation and generated exercises are needed; permissions must cover the actual use.
- Can artists supply permission and an existing timed caption track for the exact video?
- Does the selected provider permit transient browser display, education, translations and timing alongside YouTube? What are attribution and reporting requirements?
- What proportion of desired Spanish songs has accurate timed lyrics? No sample coverage or playback tests performed.
- API availability and free access do not establish licensed content. No plan price or blanket legal conclusion verified.

## Conclusion and next step
Official YouTube does not provide arbitrary viewers with downloadable transcripts for any pasted video. Native captions are the simplest exact-video display path. Interactive lyric teaching requires a separately permitted text source plus version-specific alignment. The user confirmed interactive lyrics are required. Next evaluate a provider agreement or authorized catalogue that covers that interaction, alongside exact-video alignment.

## LRCLIB permission review — 2026-12-01

Conclusion: API access is openly offered, but the reviewed public material does not establish permission covering third-party lyric display, educational manipulation/translation, or a special exception for transient use. This is an unresolved license question, not proof that every use is prohibited.

Evidence checked:
- [API documentation](https://lrclib.net/docs.txt) invites application access subject to client identification and rate limits. No explicit education/no-persistence lyric-use grant was found.
- [Current MIT LICENSE](https://github.com/tranxuanthang/lrclib/blob/main/LICENSE) grants rights in software and associated documentation. It is not evidence of a publisher license for all songs served by the API.
- [Issue 111](https://github.com/tranxuanthang/lrclib/issues/111) asks about lyric rights and caching; the inspected discussion does not supply a maintainer clearance. Community speculation is not an authoritative legal determination.
- [Issue 134](https://github.com/tranxuanthang/lrclib/issues/134) directly asks about displaying lyrics and underlying rights, including on-demand retrieval. The inspected thread contains questions and follow-ups, not a maintainer grant. These commercial-use questions do not establish a prohibition on educational use either.
- [Legal documentation PR 74](https://github.com/tranxuanthang/lrclib/pull/74) remains open/unmerged. Its proposed noncommercial/contributor/DMCA language must not be represented as adopted terms.
- Browser inspection of the [homepage](https://lrclib.net/) showed no Terms link in its rendered navigation. The [developer portal](https://lrclib.net/developers) offers a shareable API authorization document after registration, but says registration records declared application details and mailbox control, not an audit or endorsement. No account was created and no authorization document was obtained. Its public text does not establish lyric rights. Portal text says no extra rate limits currently, conflicting with API documentation; recheck if registration is chosen.

No standalone public lyric-use terms granting this exact use were located in the inspected site, documentation, current repository license or relevant discussions. Do not describe absence of located terms as definitive absence of any agreement.

Recommended question to the maintainer (draft only; not sent):

> We are building a free Spanish-learning website. It would fetch lyrics on demand, display them alongside the official YouTube embed, and let learners select words, highlight passages and perform language exercises. Text would remain only in session memory, with no persistent lyric storage or caching. Does LRCLIB permit this API use, and does it hold or sublicense rights covering this lyric display and manipulation? Would translation require additional permission? If underlying lyric rights are not covered, what permissions must we obtain separately? Please identify any attribution, reporting, territory or retention requirements.

Next step: seek a written answer distinguishing service authorization from underlying lyric rights, or use a repertoire independently cleared for these uses. No emails or GitHub comments sent, no lyrics fetched, no integration implemented.

## Revisit when
Before implementation, when selecting a provider or jurisdiction, on API/policy changes, or when matching a new video version. No periodic refresh or hook installed.

## Catalogue spot-check — 2026-12-01

User requested evaluating catalogue coverage while treating permission as an assumption, not a verified grant. Queried public `/api/v2/search` metadata only for Shakira, Juanes, Rosalía, Bad Bunny, Luis Fonsi and Celia Cruz. No lyric payloads fetched or stored.

Examples returned with `hasSyncedLyrics=true`: Shakira — Tú (38240585), Acróstico (30987860); Juanes — La Camisa Negra (36535145), Me Enamora (16287508); Rosalía — DESPECHÁ (36613702), SAOKO (34944796); Bad Bunny — Tití Me Preguntó (8626285), Yonaguni (15909190); Luis Fonsi — Despacito ft. Daddy Yankee (6608105), Échame La Culpa with Demi Lovato (8800928); Celia Cruz — La Negra Tiene Tumbao (9092699), Quimbara (40235303). Celia Cruz — Rie y Llora (36413812) returned plain lyrics available but synchronized lyrics absent.

Reproduce using [metadata search](https://lrclib.net/api/v2/search?q=Juanes&artist_name=Juanes), substituting the artist. Artist/title text above is normalized for readability. Search results include duplicates and video-style titles; those titles do not prove a match to a specific video ID. Availability flags do not verify text correctness or timing accuracy. This sample is not an exhaustive catalogue or completeness estimate.

## API access and limits — 2026-12-01

Rechecked [API documentation](https://lrclib.net/docs.txt) and the rendered [developer portal](https://lrclib.net/developers). No credentials required for reads. Portal registration is free and uses email verification with an eight-digit code; no account created here. Documentation distinguishes public `Lrclib-App-Id` for browser apps and secret `Lrclib-Api-Key` for server apps. Post-login issuance was not verified.

Published approximate requests/minute: generic 45/IP; identified 90/IP; registered browser 180/IP plus 6,000/app; registered server 6,000/app. These are changeable, not contractual. Portal contradicts the registered uplift: it says registration currently provides no additional limits. Honor `Retry-After` on 429; use sequential requests and bounded retries.

Read endpoints: `/api/v2/search` (beta metadata only), `/api/search` (includes lyrics), `/api/get` (artist/title with optional album/duration), `/api/get/{id}`. Searches cap at 20 without pagination; `q` overrides structured filters. Duration matching permits ±2 seconds. Client identification is required; browser clients can use `Lrclib-Client`.

Proposed Bocaditos flow: metadata search, learner confirms recording, fetch chosen ID once, parse timed cues in memory, and synchronize using player time without further lyric requests. Debounce search and avoid fetching on every highlight. Search caps mean broad artist results cannot establish catalogue completeness. Video duration can include an intro/outro and should not automatically be used as recording duration.

Start anonymous for evaluation; optional registration can wait until actual usage warrants it. Do not promise registered throughput until LRCLIB resolves the conflicting published statements. Never put a server API key in browser code or Git. No implementation or account mutation performed.

## SAOKO comparison and interactive prototype — 2026-12-01

The official video is [ROSALÍA — SAOKO](https://www.youtube.com/watch?v=6o7bCAZSxsg), ID `6o7bCAZSxsg`. Browser player displayed 2:20 and captions unavailable. Retrieved LRCLIB records 155664 and 32106875 only into process memory: each has 53 LRC cues, with identical text sequence and timestamps (zero offset throughout), despite durations of 138 and 141 seconds respectively. First cue 0.68 s; final cue 133.25 s. Both advertise word timing. Duration labels alone therefore cannot identify a better match.

Created a separate local listening-lab HTML artifact outside the project: official embed plus on-demand client-side LRCLIB requests, selectable words, hide/reveal practice, cue navigation, manual timing offset, record selector and session clearing. No lyric text is bundled or written to disk; no server-side lyric proxy or browser persistence is used. The demo uses line timing, not word-level karaoke timing. User authorization to assume rights for exploration is not a verified rights grant.

Browser verification: live API load produced 53 cues; word selection enabled hiding, hide/reveal changed the selected word state, next-line navigation advanced the selector, and session clearing removed all lyric buttons. Official YouTube embed returned error 150 in this environment. No bypass attempted. Actual playback synchronization and vocal alignment remain unverified; the demo reports playback failure and supports manual lyric inspection. Do not mark SAOKO embed eligibility or lyric/video alignment verified based on this experiment.

## How LRCLIB is intended to match audio — 2026-12-03

Question: without a source-audio URL, how can synchronized lyrics be useful? Reviewed official documentation, release notes and client source; no audio or additional lyrics downloaded, no software installed or executed.

- The [official LRCGET client](https://github.com/tranxuanthang/lrcget) targets an existing offline music library. The user already supplies the audio; LRCLIB supplies matching lyric data. The README's automatic sidecar-export description is older than the [2.0.0 release](https://github.com/tranxuanthang/lrcget/releases/tag/2.0.0), which makes export optional and documents choosing a local reference audio file while editing timings. Do not assume current LRCGET leaves lyrics only in memory; its release describes internal storage.
- The inspected [lookup implementation](https://github.com/tranxuanthang/lrcget/blob/main/src-tauri/src/lrclib/get.rs), blob `2cac4f98360b66c10eeff98a9e6e3e8a4dc19a4f`, sends title and artist, optional album, and valid rounded duration. This lookup sends neither audio nor an acoustic fingerprint. The [API contract](https://lrclib.net/docs.txt) describes a duration tolerance of two seconds. This is a metadata-based candidate match, not measured vocal alignment.
- The [publication implementation](https://github.com/tranxuanthang/lrcget/blob/main/src-tauri/src/lrclib/publish.rs), blob `51166cc95a36b7e22a0c424bb883e9e6b70912b7`, sends song metadata and lyric/timing data, with no dedicated reference-audio upload or URL field. The editor supports contributors listening to their own file and adjusting timings. This establishes a supported contribution workflow, not the provenance of every database record.
- The client classifies a response as synced when `synced_lyrics` is present; it does not verify playback alignment in that classification. Optional `isrc` and `spotify_id` fields occur in its response struct, but they are absent from the documented current response contract and the inspected DtMF record. Their presence in a client type does not establish populated identifiers or an available lookup mechanism.
- The release's local file fingerprinting detects changed/moved files during library scans. It is not evidence that LRCLIB recognizes audio to select lyrics. [Issue 303](https://github.com/tranxuanthang/lrcget/issues/303) contains user reports requesting timing offsets; those reports illustrate mismatches, not a measured error rate or maintainer guarantee.

Inference: timestamps can be reused across files containing the same recording with the same timeline, regardless of hosting location or encoding. An exact download URL is therefore unnecessary for that workflow. Matching metadata still cannot distinguish every edit, intro, remaster or performance. Identical duration does not prove alignment.

For Bocaditos, recommendation only: choose a specific video, find a candidate lyric record, and validate cues near the beginning, middle and end before approving the pair. A constant delay can use an offset; changing drift, cuts or a different performance require another record/video or separate alignment work. Keep lyric availability distinct from verified video alignment. A proposed durable pairing contains provider/video IDs and review status (and an offset if compatible with the accepted storage model), never excerpt text. No product/schema change made here.

Conclusion: LRCLIB makes sense as metadata-matched timed lyrics for audio the client already has. It does not establish an automatic, verified YouTube-to-lyrics pairing. No coverage/success rate or alignment for the currently browsed song was tested. Revisit when implementing source selection or approving a new video/record pairing.


## Local embed origin diagnosis — 2026-12-06

La Perla's official embed failed with IFrame API error 150 when hosted at `http://127.0.0.1:4326`, in both Chrome and the in-app browser. Switching only between youtube.com and youtube-nocookie.com did not resolve it. An isolated API diagnostic at localhost reached player state 1 (playing); the actual privacy-enhanced activity then played through 19 seconds in Chrome. In-app player loaded after the same host change. Temporary diagnostic removed.

[YouTube's error reference](https://developers.google.com/youtube/iframe_api_reference#onError) describes 150 as equivalent to 101 (embedded playback disallowed); 153 identifies missing client identification. The observed 150 here does not establish a universal owner prohibition: changing the legitimate parent origin fixed it. Root cause is narrowed to origin-dependent acceptance; YouTube's internal rule is unknown. Existing strict-origin-when-cross-origin policy retained. Implementation and recovery: frontend README local playback section. Recheck if a different video or deployed domain fails.
