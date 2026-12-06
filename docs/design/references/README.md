# Design references

Current owner-selected direction, updated 2026-12-06. These are interactive design references, not a deployed product frontend.

## Official baseline and preserved evidence

The [UI baseline](../ui/README.md) links authoritative CSS tokens, the implementation specification and future frontend task. This catalogue owns reference locations, not a second copy of the UI requirements.

- [Selected mascot facial accents](2026-12-05/mascot-rose-accents-selection.png): **left column only**, short rose lashes and rose cheeks in both themes; right-column brown lashes not selected.
- [Default mascot — medium fine paper with fine lines](2026-12-05/mascot-medium-paper-fine-lines.png): exact approved dark/Cream study; [treatment specification](../ui/mascot.md).
- [Accepted brand defaults](2026-12-05/brand-defaults.html) · [source](2026-12-05/brand-defaults.fragment.html).
- [Quiet editorial board](2026-12-05/quiet-editorial-board.png): mood and spacing only; generated logo/character are not replacement assets.

## Selected song activity direction

[Optional video above the lyric](2026-12-06/song-activity-video.html) · [source](2026-12-06/song-activity-video.fragment.html). Approved 2026-12-06: video, sentence and visible support form one centered group that rebalances on toggle changes. Original logo and rose markers remain. The mock player is illustrative; implementation uses YouTube's native controls with a 200px minimum height. The source includes a “Video available” design control. No-video behavior retains the reference below.

[Dark and Cream activity](2026-12-05/song-activity-themes.html) · [source](2026-12-05/song-activity-themes.fragment.html). Frozen approved baseline at `6967085`; preserve both files unchanged. Exact behavior and measurements now live in the [song specification](../ui/song-activity.md).

Verified 2026-12-05 in Chrome at 320px, 390px and 820px comparison widths: both themes, six synthetic sentences across all four view states, exclusive switches, persistent selection, highlights, bubble dismissal and image decoding. Phone panels are 700px tall; this is not evidence of fit for arbitrary content or every device height.

## Selected hangman reference

[Wifi hangman](2026-12-05/hangman-wifi.html) · [Source fragment](2026-12-05/hangman-wifi.fragment.html)

Keep Wifi’s changing reactions, heart-balloon popping loss sequence and small heart hints that reveal random missing letters. This selected snapshot is preserved unchanged; it predates the consolidated theme tokens.

## Sources and retired iterations

Original assets: [Bocaditos Figma](https://www.figma.com/design/wCGZkp5ho1ZuYfexJDC5Y8/bocaditos-de-espanol). Mascot base node 457:9685; horizontal logo node 302:2862. Original [hangman activity](https://judithsanchez.github.io/hangman-game-v2/).

Superseded song snapshots, rejected mascot layouts and exploratory color comparisons were removed from the current folder at the owner’s request. They remain recoverable in Git at commit `71565e2`. The retained set is the brand board, accepted palette defaults, approved medium-paper mascot, selected hangman and current two-theme song activity.
