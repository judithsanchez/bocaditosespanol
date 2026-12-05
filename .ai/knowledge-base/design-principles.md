# Website design principles

Owner-confirmed 2026-12-05. The [official UI baseline](../../docs/design/ui/README.md), [CSS tokens](../../styles/tokens.css) and [song activity specification](../../docs/design/ui/song-activity.md) are now canonical. The [local frontend](../../frontend/README.md) now implements the catalogue and activity using saved local admin content and shared Zod API contracts.

## Principles

- Mobile first: phones and taps drive every layout; desktop adapts the same hierarchy.
- Quiet editorial: minimal navigation, comfortable reading, restrained accents and generous but balanced spacing.
- Dark defaults to Warm charcoal; light defaults to Cream. Exact values live in the token file, not competing palette documents.
- Preserve original Figma logo/character geometry. Warm-grey mascot colors are accepted; eyes and other colors stay original. The default finish is [medium fine paper with very fine neck/arm lines](../../docs/design/ui/mascot.md), with short rose eyelashes and subtle rose cheeks (`#DF9B96`, selected left-column reference), approved 2026-12-05; production texture/accent application remains pending. Generated mood-board artwork is not a replacement asset.
- English interface and explanations; Spanish lyrics. Reading text remains clear and larger than supporting text.
- Game/activity screens fit the available viewport without scrolling. Do not hide overflow or shrink essential text to claim fit. Long-content constraints need an explicit design decision.
- Essential actions work by tap, with keyboard accessibility preserved. No text input/software keyboard is needed in the song activity.

## Accepted activity decisions

The song specification owns exact layout, exclusive supporting views, persistent sentence-to-sentence selection, Pink edge markers and centered single-bubble behavior. The [frontend task](../tasks/song-activity-frontend.md) records implementation acceptance criteria. No mascot placement was accepted on the reading screen.

Webby is the internet witch; Wifi is her lizard sidekick. In the retained hangman reference, Wifi’s changing reactions and heart-balloon popping communicate game state. Small heart hints reveal missing letters. These mechanics remain part of that activity.

## Remaining scope

Level-based word selection and curriculum mappings remain open; the current frontend is for local administration. The owner reaffirmed no activity scrolling and short sentences; an explicit space-needed state handles insufficient viewport space without clipping or shrinking text. The current mock is a frozen visual baseline using synthetic data. Other activities may need their own specifications; do not generalize every song component into a global requirement.

## Evidence

Direct owner approval, 2026-12-05; [preserved references](../../docs/design/references/README.md). Superseded iterations are recoverable in Git. Product/storage scope remains in [product intent](product-intent.md).
