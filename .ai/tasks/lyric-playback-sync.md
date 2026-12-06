---
status: done
branch: master
updated: 2026-12-06
---

# Lyric playback synchronization

Persist exact-aligned LRCLIB cues without replacing source revisions, expose typed admin timing, and advance reading with YouTube time. Owner explicitly requested dev/admin DB persistence. No word/translation AI reruns.

## Verification

Additive migration applied and Prisma regenerated. All three existing song sources matched LRC text and saved timing; La Perla activity returned 65 cues. Browser showed automatic progression from sentence 1 to 5 and later sentences, translation following, sentence navigation, manual mode and word lookup. Typecheck, build and structure checks passed; no tests. Player timer pauses while hidden and destroys on route disposal. Temporary playback diagnostic was removed.

## Limits

Exact sequence matching ignores whitespace/NFC differences only; mismatches do not receive guessed timing. An LRC line covering more than one sentence can only identify its first sentence; no invented intra-line timing. Instrumental gaps retain the previous displayed sentence. Timing offsets and measured vocal alignment are not implemented. Public learner endpoint is still outside the local admin application. Changes uncommitted.
