# Song activity — implementation specification

Owner-approved Quiet editorial v1, 2026-12-05. Implement against the [frozen interactive reference](../references/2026-12-05/song-activity-themes.html), using [official tokens](../../../styles/tokens.css). This specifies future frontend behavior; the mock's synthetic data is not a production data contract.

## Composition

One sentence per view. English controls, translation, literal gloss and context; Spanish lyric. No video, text input, on-screen keyboard, extra section headings or mascot. Reading is left-aligned, not centered text; the content group is vertically balanced in the available space.

Top bar: original symbol only, 34px square, left. Song title and artist inline and right-aligned; secondary ink for artist. Keep metadata wrap readable for long titles. Thin separator below. Under this bar, right-align previous arrow, sentence counter and next arrow. Disable previous/next at bounds. Do not add “Songs” or a marketing subtitle.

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

Only one centered bubble can exist. Tapping an eligible word opens/replaces it. Show the surface word and part of speech, then English possibilities with their Spanish lemmas; preserve multiple plausible meanings rather than pretending the bubble resolves the contextual answer. Match the stacked, spaced rows in the reference. No close icon. Outside tap and Escape dismiss. Sentence navigation or enabling a translation dismisses stale hints. Keep focus and dismissal usable with keyboard and assistive technology without triggering a software keyboard. Define appropriate dialog semantics and focus restoration during implementation.

## Responsive geometry and content limits

The reference uses 390 × 700px phone panels and was checked at 320px width too. Its 24px rounded device frame and side-by-side theme labels are preview chrome, not a mandatory rounded product viewport.

Reference measurements: 24px horizontal padding (20px at ≤350px), header 54px, navigation 44px plus 12px top margin, bottom controls 54px, main padding 16px vertically and 22px content gap (18px narrow). Bubble width is viewport minus 40px, maximum 320px, 24px padding and 10px radius. Use the token font stacks exactly for the first implementation; replacing fonts changes wrapping and requires review.

Implement the activity within the actual available dynamic viewport, accounting for safe areas/browser chrome. Keep the reading column comfortably narrow on desktop; do not stretch prose across the entire display. No document or nested scrolling in the supported activity states; no clipping hidden behind `overflow: hidden` as a substitute for fit.

The six reference sentences fitting 700px height do not prove that arbitrary sentences, context or accessibility text scaling will fit. Before completion, check realistic longest content and shorter phone heights. If content cannot fit at readable sizes, surface that constraint for an explicit pagination/content decision; do not silently split a sentence, truncate essential text or shrink fonts below the baseline. The one-sentence rule is settled; unlimited-content fit is not.

## Colors and fidelity

Use the token file for all exact values. Dark is warm charcoal, light is Cream. Original logo is ivory on dark and dark ink on Cream. Brand rose remains the marker/separator color; active controls use deeper rose on Cream as in the approved two-theme mock. Mascot grey is a brand default, not a requirement to add a character here.

Do not change the frozen HTML during implementation. Compare the real frontend against it in both themes and with identical synthetic content, including no supporting view, each supporting view and one/multiple-meaning bubbles. Accessibility semantics may improve, but visible layout changes require review.

## Dependencies still open

Frontend routing/application shell, production content adapter, level eligibility, long-content fallback and theme-selection persistence are future implementation decisions. No video placement elsewhere is decided here. Backend translation/storage, catalogue, grammar and lexical decisions are not replaced by this UI specification.
