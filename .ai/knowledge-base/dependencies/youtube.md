# YouTube IFrame Player API

Checked 2026-12-01. Selected for the standalone prototype; not integrated into the project core.

## API use and access

- Official embedded player handles video playback.
- `getCurrentTime()` and player state drive active-line selection; `seekTo()` supports replay, with play/pause controls.
- No YouTube Data API key is needed. The prototype does not call the Data API or caption-download API; their quota units do not apply to these player controls. No numerical IFrame request limit was established in this investigation.
- [LRCLIB](lrclib.md) supplies lyric text and cues separately. Playback polling does not make lyric API requests.

## Verified behavior and limitations

- Official SAOKO video `6o7bCAZSxsg` displayed 2:20 and captions unavailable.
- Its embed returned error 150 in the prototype environment. Live synchronized playback and vocal alignment remain unverified; manual lyric inspection works.
- The documented IFrame API does not expose caption text for our interactive interface.
- Handle unavailable/blocked embeds. Different edits, intros and performances may need timing offsets or segment alignment; title/duration alone cannot establish a match.
- Use actual player time rather than an independent timer to account for pauses, seeks, buffering and playback-speed changes.

Sources: [player API](https://developers.google.com/youtube/iframe_api_reference), [official SAOKO video](https://www.youtube.com/watch?v=6o7bCAZSxsg), [experimental evidence](../../research/youtube-synchronized-lyrics.md).
