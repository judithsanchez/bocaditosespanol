# Song activity — implementation specification

Owner-approved Quiet editorial v1, 2026-12-05. Implement against the [frozen interactive reference](../references/2026-12-05/song-activity-themes.html), using [official tokens](../../../styles/tokens.css). The [frontend](../../../frontend/README.md) implements this behavior against shared admin API contracts using saved local database content.

## Composition

One sentence per view. English controls, translation, literal gloss and context; Spanish lyric. No text input, on-screen keyboard, extra section headings or mascot. Reading is left-aligned, not centered text; the content group is vertically balanced in the available space.

Owner-approved optional video, 2026-12-06: when the song has a valid saved YouTube video ID, show its embedded player above the lyric. **Video, lyric and visible supporting text form one vertically centered group** between sentence navigation and the bottom switches. When Translation, Literal or Context changes, recenter the entire group, including the video. Do not center only the text beneath a pinned video or pin the lyric to a fixed screen position. Use a 28px video-to-lyric gap and retain the existing lyric-to-support spacing. With no valid video ID, omit the player and its gap entirely; retain the original text-only layout. See the [approved optional-video reference](../references/2026-12-06/song-activity-video.html).

Use the native YouTube player, full reading-column width, nominally 16:9 with a 200px minimum height to satisfy YouTube's minimum player viewport. No autoplay or sentence synchronization. Keep the same iframe across sentence/toggle updates so playback is not restarted. “Available” means a valid saved ID, not a verified playback entitlement: removed, private or embed-disabled videos may show YouTube's own error. No discovery or availability API is called. The embed uses the privacy-enhanced YouTube host; loading a saved video contacts YouTube, while a text-only activity makes no player request.

Top bar: original symbol only, 34px square, left. Song title is right-aligned. Owner follow-up, 2026-12-05: omit placeholder artist labels in the UI; the canonical contract still retains artist metadata. Keep metadata wrap readable for long titles. Thin separator below. Under this bar, right-align previous arrow, sentence counter and next arrow. Disable previous/next at bounds. Do not add “Songs” or a marketing subtitle.

Main: Spanish lyric is largest (22px, Georgia, line-height 1.5). Supporting translation/literal is 16px Arial; context 15px. Interface credit 14px; switches 13px (12px in the narrow reference). These are baseline sizes at a 16px root; never shrink reading text to force overflow to disappear. Preserve user text scaling.

Use a short rose rule above the visible supporting block (26 × 2px, 14px below rule), aligned to the same left edge as the lyric. No repeated headings or large cards around each text section.

Bottom: thin full-width divider followed by Translation, Literal, Context switches, evenly distributed. Track 22 × 13px; the whole labeled control is tappable, at least 44px tall. The small track is not the touch target.

## State and behavior

Represent the supporting view as one value: `none | translation | literal | context`, initially `none`. Tapping an inactive control selects it; tapping the active one returns to `none`. Never allow two supporting blocks at once. Keep the value when moving between sentences; this does not authorize browser storage or saved learner progress.

| View | Supporting block | Word markers |
| --- | --- | --- |
| none | none | visible |
| translation | contextual English | hidden |
| literal | literal English | hidden |
| context | extra explanation | visible |

Use the same content alignment in every state. Translation controls should not cause the header/footer to move. If supporting data is unavailable, do not fabricate it: render its control unavailable with an accessible reason. Backend readiness remains governed by existing product contracts.

Selected words use brand-rose Pink edge markers, offset 4px right and 3px below, 4px tall, rotated -1.5 degrees with the imperfect polygon from the reference. They sit behind/below the letters without obscuring them. Do not use solid pink text or a full opaque text highlight. Level-based word selection remains unresolved; consume prepared eligibility rather than inventing a level algorithm.

Only one centered bubble can exist. Tapping an eligible word opens it when closed. While it is open, the next click anywhere dismisses it without activating a control underneath; another word can then be opened. Show the surface word and part of speech, then English possibilities with their Spanish lemmas; preserve multiple plausible meanings rather than pretending the bubble resolves the contextual answer. Match the stacked, spaced rows in the reference. No close icon. Any second tap/click (including inside), Enter and Escape dismiss. Sentence navigation or enabling a translation dismisses stale hints. Keep focus and dismissal usable with keyboard and assistive technology without triggering a software keyboard. Use a named nonmodal dialog with dismissal instructions and restore focus to the original word on dismissal. Tab/Shift+Tab dismiss and move directly to the next/previous word or control; Enter/Space opens a focused word. These keyboard and dismissal details were requested by the owner on 2026-12-05.

Owner-approved follow-ups, 2026-12-05: Left/Right arrow keys navigate sentences without wrapping at bounds. Keyboard focus uses a shared thin, open hand-drawn oval on controls, with a roomy irregular frame on the meaning dialog. Catalogue rows remain fully clickable but indicate focus on the title and “Read song” action rather than framing the entire row. Forced-color mode retains a system outline.

## Responsive geometry and content limits

The reference uses 390 × 700px phone panels and was checked at 320px width too. Its 24px rounded device frame and side-by-side theme labels are preview chrome, not a mandatory rounded product viewport.

Reference measurements: 24px horizontal padding (20px at ≤350px), header 54px, navigation 44px plus 12px top margin, bottom controls 54px, main padding 16px vertically and 22px content gap (18px narrow). Bubble width is viewport minus 40px, maximum 320px, 24px padding and 10px radius. Use the token font stacks exactly for the first implementation; replacing fonts changes wrapping and requires review.

Implement the activity within the actual available dynamic viewport, accounting for safe areas/browser chrome. Keep the reading column comfortably narrow on desktop; do not stretch prose across the entire display. No document or nested scrolling in the supported activity states; no clipping hidden behind `overflow: hidden` as a substitute for fit.

The six reference sentences fitting 700px height do not prove that arbitrary sentences, context or accessibility text scaling will fit. Owner clarification, 2026-12-05: sentences will remain short and the activity must not scroll. The implementation checks available space at readable sizes and shows a space-needed message when a viewport or enlarged text cannot accommodate the sentence; returning to the catalogue remains available. It never silently splits, truncates or shrinks essential text. This is a visible content-fit fallback, not pagination or support for arbitrarily long content.

## Colors and fidelity

Use the token file for all exact values. Dark is warm charcoal, light is Cream. Original logo is ivory on dark and dark ink on Cream. Brand rose remains the marker/separator color; active controls use deeper rose on Cream as in the approved two-theme mock. Mascot grey is a brand default, not a requirement to add a character here.

Do not change the frozen 2026-12-05 HTML during implementation; it remains the no-video baseline. The approved 2026-12-06 reference adds the optional-video layout. Compare the real frontend against the applicable reference in both themes, including no supporting view, each supporting view and word bubbles. Accessibility semantics may improve, but visible layout changes require review.

## Dependencies still open

The local frontend supplies a plain TypeScript shell, hash navigation, an asynchronous local admin API source and in-memory theme selection. Production authentication/hosting, learner-level eligibility and any theme-selection persistence remain future decisions. Video synchronization remains outside this change. Backend translation/storage, catalogue, grammar and lexical decisions are not replaced by this UI specification.

Owner-approved admin integration, 2026-12-05: replace runnable mock data with local database reads. Real dictionary entries use previous/next meaning arrows inside the bubble; these controls do not dismiss it. One saved accepted sense per page preserves the no-scroll activity layout. Missing translations or explanations disable the relevant switch. The frozen synthetic design reference remains unchanged.
