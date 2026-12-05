# Website design principles

Status: initial owner-confirmed direction, 2026-12-05. These are product design requirements, not implemented UI or a finished visual system.

## Confirmed principles

1. **Mobile first, throughout.** The phone is the primary place people will use Bocaditos. Design every screen and interaction for phones first, then adapt it to desktop.
2. **Minimal and straightforward.** Use the least convoluted design that supports the task. Keep navigation, controls and interaction flows simple.
3. **Dark and light defaults are selected.** Warm charcoal `#272220` for dark mode; Cream `#F1E8DA` for light mode (not pure white).
4. **Comfortable reading is central.** Learners will encounter substantial text. Keep it clear, legible and comfortably spaced; avoid cramped layouts.
5. **Taps are the primary interaction.** Design for fingers and a phone screen. Essential actions and information must be usable through tapping.
6. **Game screens fit one viewport.** Character selection and active game screens must not scroll. Balance content within the available phone viewport while preserving readable type and useful tap targets; do not compress everything or hide essential game state.
7. **Preserve original brand artwork.** Use original Figma logo geometry and proportions; the song activity uses the symbol without lettering. Preserve original SVG character shapes. Generated mood-board approximations do not authorize redrawing the logo. Muted color treatments can be explored in copies.


8. **Interface language is English.** Navigation, controls, translations and explanatory context are in English; song excerpts remain in Spanish (owner clarification, 2026-12-05).

## Accepted color defaults

Owner accepted on 2026-12-05: dark background `#272220`, light background `#F1E8DA`, mascot body `#686462` with detail lines `#8C8581`. Keep original eyes and other character colors. The logo uses creamy ivory on dark and dark ink on cream. Brand rose `#DF9B96` remains the selected word-marker accent. The [background comparison](../../docs/design/references/README.md) is evidence of the selection; other background and mascot-layout proposals are not accepted.

## Working implications

These translate the principles into review criteria; exact components and measurements remain proposals until designed and reviewed.

- Establish content order and the complete learning flow at phone width before composing desktop layouts. Desktop can use additional space while preserving the same clear hierarchy.
- Favor a clear reading column, readable text sizes, comfortable line spacing and separation between Spanish, translations and word details. Reduce competing interface elements before reducing text size or spacing.
- Make tappable words and controls discoverable and comfortably separated. Keep essential information available without hover, and make opening, closing and returning from details straightforward. Preserve keyboard access as well.
- Keep frequently needed actions easy to reach. Use additional detail only where it helps the learner, without creating a maze of menus or repeated taps.
- Define colors by their roles (background, text, secondary text, selection, borders and feedback) so dark and light appearances can be evaluated independently. Readability and interaction states take priority over decoration.
- Review realistic text-heavy states and long content on a phone, including word details and translations, rather than relying on sparse showcase screens.

## Open visual decisions

The owner supplied Figma assets and selected the [initial design references](../../docs/design/references/README.md) on 2026-12-05: the Quiet editorial rose/turquoise board and the latest warm-color Wifi hangman mock. Use warm charcoal, creamy ivory, restrained accents and comfortable spacing as the starting direction. Exact typefaces, global accent choice and final component tokens remain open. Retired explorations remain available in Git history; the reference index lists only current baselines.

Webby is the internet witch and Wifi is her lizard sidekick; they are the main story characters. In hangman, Wifi's changing reactions and heart-balloon loss sequence are functional game feedback, not optional decoration. Small heart hints reveal random missing letters. Keep these mechanics recognizable in subsequent mockups.

The owner selected the **Short accent** song-activity mock with excerpt arrows on 2026-12-05; see the [selected song activity direction](../../docs/design/references/README.md#selected-song-activity-direction). Use its symbol-only logo, compact song credit, right-aligned excerpt navigation, short accent separators and bottom visibility switches as the next design baseline. One sentence occupies each view; the selected word-detail surface is one centered bubble. Final tokens and behavior beyond the demonstrated mock remain open under [product intent](product-intent.md). These principles do not change learning scope, excerpt rules or persistence decisions.

## Song word emphasis

Owner clarification, 2026-12-05: all three supporting views start off. When both translations are off, emphasize selected Spanish words according to the learner's level. Turning either translation on hides those highlights; turning it off restores them. Translation, Literal and Context are mutually exclusive: enabling one switches the other two off, and all may be off. Either translation hides word highlights; Context alone keeps them. The selected view persists between sentences. The [word-highlight proposals](../../docs/design/references/README.md) demonstrate the interaction with fixed sample words; owner subsequently selected Pink edge geometry in brand rose `#DF9B96`; level-based selection rules remain unresolved. Song title and artist belong in the top bar beside the original logo symbol. See the latest selected refinement in the design reference index.

## Word bubble interaction

Owner direction, 2026-12-05: show one centered word bubble at most. Activating another word replaces its contents; it never adds a second bubble. No visible close button: outside tap dismisses, with Escape preserved for keyboard users.

## Evidence

- Source: direct owner instructions in the design discussion on 2026-12-05; summarized here rather than stored as a transcript.
- Related context: [core product intent](product-intent.md) and [learning insights](learning-insights.md).
- Verified 2026-12-05 against that instruction and the recorded product scope. No production UI implementation or usability validation is claimed.
