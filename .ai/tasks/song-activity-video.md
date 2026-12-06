---
status: done
branch: master
updated: 2026-12-06
---

# Optional song activity video

## Outcome and scope

Implement the owner-approved mobile layout: video, lyric and visible supporting text form one vertically centered group between sentence navigation and bottom switches. Recenter the entire group when support changes. Without a valid saved video ID, retain the previous text-only layout. No autoplay, synchronization, video discovery, database changes, deployment or commits.

## Done when

- [x] Saved valid YouTube ID renders one embedded player; absent/invalid ID renders none.
- [x] Video and text center together and recenter when supporting text changes; existing logo, highlights and controls remain.
- [x] Sentence navigation and toggles preserve the player instance; no-video behavior remains unchanged.
- [x] Approved reference and canonical documentation updated; relevant checks and visual verification recorded.

## Current checkpoint

Existing AdminSong.youtubeVideoId and canonical video-ID validator suffice. Implementation adds the player inside reading-content; the existing centered parent and fit guard govern the full group. Unrelated worktree edits are preserved.

## Next step

Owner review of the local UI; no commit, merge or deployment requested.

## Verification

2026-12-06:

- Typecheck and frontend build passed using Node 20.19.0. Global formatting, structural checks and diff whitespace checks passed; focused CSS formatting rechecked after the narrow-screen spacing adjustment.
- Browser inspection: saved DtMF ID renders the player and sentence navigation changes the lyric without replacing the iframe in code. YouTube reports that recording unavailable; successful playback is not verified.
- Live Pedro Navajas activity has no iframe and retains centered translation toggling at a measured 390 × 700 CSS viewport, with no document overflow. Both light and dark appearances were inspected across the live activities.
- Saved standalone reference inspected with video and Context enabled: the entire group centers, original logo and rose highlights render, and controls remain at the bottom. Live video-plus-support was not observed because the saved video song has no translations; its centering follows the same measured reading-content parent, with reference interaction as visual evidence.
- Invalid IDs are rejected by the existing canonical validator before iframe creation; no data mutation or fixture was added.
- The 2026-12-05 reference remains unchanged. No tests created or run under the project policy. No automatic learning topic captured: this is a scoped UI composition change, not a new setup or architecture capability.

## Research

[YouTube player parameters](https://developers.google.com/youtube/player_parameters), checked 2026-12-06: standard iframe supports native controls and inline playback; minimum viewport 200 × 200px. No IFrame JS API needed for unsynchronized embedding.

## Knowledge impact

Updated the [canonical specification](../../docs/design/ui/song-activity.md), [frontend guide](../../frontend/README.md), reference catalogue, root guide and knowledge index/YouTube note. Preserved the approved mock as a new dated reference.

## Delivery

Local changes on master; not committed, pushed or deployed.
