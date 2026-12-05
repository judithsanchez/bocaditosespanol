# Initial design references

Selected by the owner on 2026-12-05 as the starting references for further mockups. These are design references, not shipped features or a final design system. Preserve these dated snapshots; create new versions for subsequent explorations.

## Quiet editorial brand direction

![Owner-selected Quiet editorial board](2026-12-05/quiet-editorial-board.png)

The supplied screenshot establishes the mood: warm charcoal, creamy ivory, restrained rose or turquoise, comfortable spacing and an adult editorial feel with expressive characters. Both accent alternatives remain references; no global accent choice is final.

The board was generated during exploration. Its redrawn logo, serif wordmark and character variations are **not** replacements for original brand assets. Use the original Figma logo, including its lettering and proportions, and original character SVG geometry in future interface mocks.

## Hangman / Wifi mobile reference

- [Standalone interactive preview](2026-12-05/hangman-wifi.html)
- [Editable inline source snapshot](2026-12-05/hangman-wifi.fragment.html)

This snapshot is the latest warm-color revision selected by the owner. It embeds the SVG assets; the standalone wrapper also references the visualization runtime/CDNs, so it is not guaranteed to work offline. Continue editing a new version, rather than overwriting this baseline.

Reference layout: 390 × 700 CSS pixels, also checked at 320 × 700 before the color-only revision. Fixed-height game and selection screens must fit the available phone viewport without scrolling. This reference does not establish support for every viewport, enlarged text setting or arbitrary phrase length; those require further layout work. Preserve readable text and usable tap targets as the screen changes.

The brand header and game controls have separate rows. The phrase sits above a compact Wifi scene. Keyboard rows are centered with accented letters grouped together. Three small heart hints each reveal a random missing letter and become popped hearts when used. Wifi changes with remaining attempts, pops the balloon on loss, and has a winning pose. Restart is an icon button. No visible explanatory footer is needed.

The keyboard, hints and restart are functional local mock interactions with one example phrase, not an integration with the original game's complete content or character-selection flow. No learner data is saved to the project.

Current palette values in the mock: background `#272220`, text `#FAEFDC`, keys `#39302C`, rose controls `#DF9B96`, rose underlines `#D69791`, balloon rose `#D79591`. Correct and incorrect keys also carry check/cross marks. Colors are working references, not final tokens. SVG fills were adjusted in preview copies; original paths and logo lettering were preserved.

## Latest header alignment

[Right-aligned song credit](2026-12-05/song-right-aligned-bar.html) · [editable source](2026-12-05/song-right-aligned-bar.fragment.html). Owner-approved current baseline (2026-12-05, commit/push requested): title and artist align to the right edge of the top bar; the original logo symbol stays left. Retains the selected brand rose Pink edge treatment and reading interactions.

## Latest selected refinement

[Brand rose edge and song bar](2026-12-05/song-rose-edge-bar.html) · [editable source](2026-12-05/song-rose-edge-bar.fragment.html). Owner selected Pink edge geometry with existing brand rose `#DF9B96` on 2026-12-05. Song title and artist now sit in the top bar alongside the original symbol; the excerpt arrows/counter stay below at right. This single-view mock retains Short accent separators and bottom switches. Contextual translation starts off and suppresses highlights when enabled. All eight visibility states fit at 320 × 700 and 390 × 700 for the sample; 390px rendering inspected. Artist remains a placeholder and level-driven word selection remains unimplemented.

## Selected song activity direction

On 2026-12-05, the owner selected **Short accent** in [Quiet layers with excerpt arrows](2026-12-05/song-quiet-navigation.html) ([editable source](2026-12-05/song-quiet-navigation.fragment.html)), then requested commit and push. This named variant is the current song-activity visual reference; Margin rail and Soft surface remain alternatives, not selected designs.

Preserve the original symbol-only logo, compact inline title/artist, right-aligned previous / counter / next group, left-aligned reading layers with short accent separators, and bottom visibility switches. The English interface surrounds Spanish excerpts. Working content type sizes are 22px Spanish, 16px translations and 15px context. The reading group rebalances when layers are hidden. No video, text entry or scrolling is present in this selected mock. The preview starts with translation visible and optional literal/context hidden; subsequent owner clarification sets contextual translation off by default (see word-highlight exploration below).

This approves a design direction, not production implementation or universal viewport/content support. Retain the recorded sample checks and revisit longer content, smaller heights and enlarged text during implementation.

## Further explorations — historical and alternatives

- [Richer sentence and hint mock](2026-12-05/song-richer-hints.html) · [editable source](2026-12-05/song-richer-hints.fragment.html). Six synthetic longer sentences over three two-sentence excerpts, with 19 distinct hinted spellings. Each hinted word opens the same centered meaning panel; English base glosses precede Spanish lemmas. Translation off by default; translation on removes visual hints while words remain tappable. All three excerpts and eight visibility combinations checked at 320 × 700 and 390 × 700 using content bounds; no overlap/overflow. First excerpt visually inspected and calles hint opened. Fixed example candidates are illustrative, not level selection or integrated dictionary output; short glosses are not exhaustive dictionary definitions.

- [Single shared word bubble](2026-12-05/song-single-word-bubble.html) · [editable source](2026-12-05/song-single-word-bubble.fragment.html). Owner requirement: at most one word bubble open. Ven and joven reuse one panel, replacing content on word activation. Outside tap/Escape closes it; same-word tap toggles it. Real opening/dismissal checked; replacement while open verified through dispatched activation because the centered panel can cover underlying words. No stacked bubbles created.

- [Centered bubble with restored separators](2026-12-05/song-bubble-separators.html) · [editable source](2026-12-05/song-bubble-separators.fragment.html). Restores the short, left-aligned brand-rose lines above contextual translation, literal translation and context that were inadvertently lost in the word-bubble exploration. Removes the full-width context divider. Centered bubble and outside-tap dismissal preserved. All-visible sample fits at 320 × 700 and 390 × 700; all three separator colors verified as `#DF9B96`.

- [Centered word bubble](2026-12-05/song-centered-word-bubble.html) · [editable source](2026-12-05/song-centered-word-bubble.fragment.html). Owner prefers a bubble centered in the phone rather than anchored to the word. Removes Close and the pointer; tapping outside or pressing Escape dismisses, tapping Ven reopens. Background reading dims while open. Center coordinates verified at 320 and 390px, outside dismissal and reopening checked. Meaning content remains illustrative.

- [Word-detail proposals](2026-12-05/song-word-details.html) · [editable source](2026-12-05/song-word-details.fragment.html). Three tap-triggered proposals for a synthetic “Ven conmigo…” excerpt: anchored Word bubble, Inline meanings, Bottom sheet. English base meanings lead (“to come”, “to see”), with venir/ver secondary; no answer is scored or automatically selected. Sheet optionally reveals forms: venir command to tú; ver present ellos/ellas/ustedes. These are possible analyses of the spelling, not equally valid interpretations of the particular sentence. Owner wants learners to infer from context; final candidate-filtering policy and word-detail style remain open. [RAE conjugation tables, p. 36](https://www.rae.es/diccionario-estudiante/docs/conjugaciones-verbales.pdf#page=36) verified 2026-12-05. Open/close interactions checked at 320 and 390px; initial renderings inspected, then bubble moved above its anchor to preserve lyric context. Only “Ven” is interactive in these focused mockups; no backend integration.

- [Brand rose marker correction](2026-12-05/song-brand-rose.html) · [editable source](2026-12-05/song-brand-rose.fragment.html). Owner preferred the first pink option's shape but rejected its off-palette pink. Corrected that variant to the existing brand rose `#DF9B96`, preserving the lower-third offset geometry. This exact-color correction has not established text contrast approval; prior contrast ratios for darker markers do not apply here.

- [Pink offset marker alternatives](2026-12-05/song-pink-markers.html) · [editable source](2026-12-05/song-pink-markers.fragment.html). Following rejection of the brown contrast revision: Dusty rose covers the lower third, Pink edge puts brighter pink mostly beneath the letters, and Berry wash uses a darker pink behind more of the word. All retain uneven offset geometry and ivory lettering. Computed stroke colors/positions and translation toggle interactions checked for all three. No pink treatment selected yet.

- [Offset marker contrast refinement](2026-12-05/song-offset-contrast.html) · [editable source](2026-12-05/song-offset-contrast.fragment.html). Owner prefers the offset marker shape and requested more readable contrast. Ivory text `#FAEFDC` over darker strokes `#65483F` and `#59483C` yields calculated contrast ratios 7.23:1 and 7.63:1. Offset geometry and translation visibility behavior retained. 390px rendering inspected. This color refinement awaits visual review; ratios are focused color checks, not an accessibility audit.

- [Offset marker highlight](2026-12-05/song-offset-highlight.html) · [editable source](2026-12-05/song-offset-highlight.fragment.html). Revises Soft wash into a deliberately uneven stroke covering the lower portion of the word, shifted right with slightly varied angles. Text stays above the stroke. Translation still removes the highlight. 390px rendering inspected and translation-off/on marker visibility checked. Fine underline and Warm ink remain available for comparison; offset treatment awaits owner selection.

- [Word highlight proposals](2026-12-05/song-word-highlights.html) · [editable source](2026-12-05/song-word-highlights.fragment.html). Soft wash, Fine underline and Warm ink alternatives retain the selected Short accent layout. Owner-confirmed behavior: contextual translation is off by default; selected words are highlighted while it is off, and highlights disappear when it is on. Word selection will depend on level; these fixed example words do not implement or establish that selection algorithm. Literal/context visibility does not suppress highlights. Default state, translation toggle behavior, excerpt navigation and all-visible fit checked at 320 × 700 and 390 × 700; Soft wash rendering inspected. Highlight style is not yet selected.

- [Quiet layers with excerpt arrows](2026-12-05/song-quiet-navigation.html) · [editable source](2026-12-05/song-quiet-navigation.fragment.html). Restores previous/next arrows on either side of the right-aligned 1 / 2 counter, as requested. Both arrows switch synthetic excerpt content and preserve visibility settings; unavailable directions are disabled. Applied to all three quiet-layer alternatives. All-visible first excerpt fits at 320 × 700 and 390 × 700; next/previous navigation checked in each alternative.

- [Quieter reading alternatives](2026-12-05/song-quiet-options.html) · [editable source](2026-12-05/song-quiet-options.fragment.html). Response to rejection of repeated layer labels: short accent marks, left margin rails, or soft background surfaces. No repeated Translation/Literal/Context headings. Initial view shows Spanish and translation only; bottom switches independently reveal literal/context. Initial visibility is exploratory, not an accepted product default. All eight visibility combinations across all three designs checked at 320 × 700 and 390 × 700 without sample overflow.

- [Reading layer separators](2026-12-05/song-reading-layers.html) · [editable source](2026-12-05/song-reading-layers.fragment.html). Subtle warm hairlines and consistent small rose Translation/Literal/Context labels distinguish the supporting layers beneath the Spanish excerpt. Hidden layers remove their separator too. Keeps original symbol, inline song credit, right-aligned counter and bottom switches. Initial 320px all-visible overflow corrected by reducing spacing, preserving 22/16/15px content type. Final all-visible view fits at 320 × 700 and 390 × 700; 390px image inspected.

- [Song header spacing](2026-12-05/song-header-spacing.html) · [editable source](2026-12-05/song-header-spacing.fragment.html). Removes “Songs” from the bar. Adds 24px above the inline title/artist credit, clear spacing around its separator, and 12px before the right-aligned excerpt indicator. All-visible content checked at 320 × 700 and 390 × 700 without overflow; 390px rendering inspected. Retains symbol-only logo, no arrows and bottom switches.

- [Song header revision](2026-12-05/song-header-layout.html) · [editable source](2026-12-05/song-header-layout.fragment.html). Original logo symbol extracted from the supplied SVG without redrawing; lettering omitted at the owner's request. Compact title and placeholder artist inline below the bar, followed by a right-aligned 1 / 2 indicator. Arrows removed; this preview displays the first excerpt without adding a replacement navigation gesture. Bottom switches and 22/16/15px content typography preserved. All eight visibility combinations checked at 320 × 700 and 390 × 700 without sample overflow; 390px rendering inspected. Song/artist are illustrative placeholders.

- [Reading typography revision](2026-12-05/song-reading-type.html) · [editable source](2026-12-05/song-reading-type.fragment.html). Spanish remains largest at 22px with 1.45 line height; both translations use 16px and context uses 15px with 1.5 line height. These content sizes remain the same at 320px rather than shrinking supporting text to fit. Bottom switches and centered, left-aligned reading preserved. All eight toggle states fit the sample at 320 × 700 and 390 × 700; computed font sizes and the 390px rendering verified. Working type choices, not a universal minimum-size accessibility claim.

- [Bottom reading toggles](2026-12-05/song-bottom-controls.html) · [editable source](2026-12-05/song-bottom-controls.fragment.html). Owner prefers the small switches over the alternatives; this revision explores placing them below excerpt navigation in the bottom thumb area. Uses buttons with switch semantics and no text entry, so interactions do not request an onscreen keyboard. The centered reading group and shared left edge remain. All eight visibility states checked at 320 and 390px widths with a 700px-high surface; no sample-content overflow. Bottom placement is awaiting owner review.

- [Reading control alternatives](2026-12-05/song-control-options.html) · [editable source](2026-12-05/song-control-options.fragment.html). Three interactive options on the accepted aligned reading direction: underlined independent buttons, a View panel with checkboxes, and inline show/hide links. No control style selected yet. All eight visibility combinations checked for each at 320 and 390px widths in the 700px-high mock; no content overflow. Original logo and synthetic excerpt retained.

- [Aligned reading layout](2026-12-05/song-reading-layout.html) · [editable source](2026-12-05/song-reading-layout.fragment.html). Latest revision removes video and its control from this mock at the owner's request. Lyrics, translations and context share one left edge; the visible content group centers vertically between stable controls and navigation. Compact independent switches remain. All eight toggle combinations checked at 320, 375, 390 and 430px preview widths with a 700px-high surface (product width capped at 390px); no overflow or misaligned content edges for the sample excerpt. Both all-visible and lyrics-only states visually inspected. General content lengths, shorter viewport heights and enlarged text remain unvalidated. This is a layout exploration, not a change to the underlying product's media requirements.

- [Full song view](2026-12-05/song-full-view.html) · [editable source](2026-12-05/song-full-view.fragment.html). English interface and explanations, Spanish excerpt, compact independent switches, visible compact video placeholder, both translations and contextual note. Four-line synthetic excerpt fits 390 × 700 and 320 × 700 without scrolling in focused Chrome checks. All four visibility controls checked. Video is not synchronized with reading; placeholder size is exploratory, not a validated YouTube embed. Arbitrary longer excerpts and enlarged text remain unvalidated; do not hide overflow or shrink type to claim universal viewport support.

- [Song view controls revision](2026-12-05/song-view-controls.html) · [editable source](2026-12-05/song-view-controls.fragment.html). Revised after owner feedback: compact song title, no editorial filler headings, independent translation/literal/context visibility toggles, simultaneous comparison, optional inline context and video on demand. Synthetic example; no backend integration. Checked at 320 × 700 and 390 × 700, including all three toggles and absence of a context box when no note exists. This supersedes the earlier comparison-link interaction as the working exploration; final layout remains under review.

- [Song activity: Listen & read / Reading room](2026-12-05/song-editorial.html) · [editable source](2026-12-05/song-editorial.fragment.html). Original logo, warm editorial palette, invented sample text, natural/literal translation comparison and tap-to-open word details. YouTube is a placeholder. Listen & read keeps media visible; Reading room opens media on demand. Checked at 390 × 700 and 320 × 700 with local word-detail and translation interactions. These are proposals, not integrated song features or a selected layout.
- [Character-selection exploration](2026-12-05/character-selection.html) · [editable source](2026-12-05/character-selection.fragment.html). Earlier exploration preserved for comparison; its embedded game view predates the selected Wifi baseline above.
- [Earlier lesson directions](2026-12-05/lesson-directions.html) · [editable source](2026-12-05/lesson-directions.fragment.html). Historical Open reading / One bite at a time exploration; not the accepted brand or lesson design.

The standalone previews depend on the visualization runtime/CDNs. Source snapshots preserve the editable mockups. Future design revisions should be saved as new dated snapshots and committed on `master` as requested by the owner on 2026-12-05; this does not authorize unrelated code commits or publication.

## Sources and verification

- [Original Figma assets](https://www.figma.com/design/wCGZkp5ho1ZuYfexJDC5Y8/bocaditos-de-espanol?node-id=1048-9433): horizontal logo node `302:2862`; character assets remain the authoritative artwork.
- [Original hangman game](https://judithsanchez.github.io/hangman-game-v2/): original Wifi attempt/win and heart-hint SVGs; original mechanics inspected on 2026-12-05.
- Owner-provided Quiet editorial screenshot, selected on 2026-12-05.
- Layout and hint/restart interactions checked with headless Chrome during the design session. After the color revision, the 390 × 700 rendering was checked again; key/text color pairs measured at least 7.4:1. This is focused validation, not a full accessibility audit.
- [Design principles](../../../.ai/knowledge-base/design-principles.md) record current direction and remaining decisions.

Next: continue mock exploration from these references, using original assets and realistic phone measures. No commit, publication or production implementation is implied.

- [One sentence per view](2026-12-05/song-one-sentence.html) · [editable source](2026-12-05/song-one-sentence.fragment.html). Six synthetic sentences with matching translations and context, one per view. Shared centered word bubble uses consistent padding and stacks each Spanish lemma beneath its English meaning. Single bubble and outside-tap dismissal retained. Checked all six views with all layers visible at 320 and 390 px; inspected the single-entry bubble at 320 px.
