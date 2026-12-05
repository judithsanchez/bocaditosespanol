# Design references

Current owner-selected direction, updated 2026-12-05. These are interactive design references, not a deployed product frontend.

## Brand defaults

| Role | Color |
| --- | --- |
| Dark background | Warm charcoal `#272220` |
| Light background | Cream `#F1E8DA` |
| Mascot body / details | `#686462` / `#8C8581` |
| Brand rose | `#DF9B96` |
| Logo on dark / cream | `#FAEFDC` / `#302A27` |

[Accepted defaults](2026-12-05/brand-defaults.html) · [Source fragment](2026-12-05/brand-defaults.fragment.html)

Preserve original Figma mascot and logo geometry. Mascot eyes and other colors remain unchanged. The [Quiet editorial board](2026-12-05/quiet-editorial-board.png) establishes mood, spacing and restrained color; its generated wordmark and character are not replacement brand assets.

## Selected song activity direction

[Dark and Cream activity](2026-12-05/song-activity-themes.html) · [Source fragment](2026-12-05/song-activity-themes.fragment.html)

- One Spanish sentence per viewport, with English interface and supporting text. No video, text input or activity scrolling.
- Original symbol-only logo; song title and artist right-aligned in the header. Compact arrows flank the sentence counter.
- Translation, Literal and Context are mutually exclusive; all start off. The selection persists between sentences.
- Either translation hides word highlights. Context alone retains them. Brand-rose offset markers with a pink edge identify tappable sample words.
- Short rose accents separate supporting text. Bottom switches remain within reach.
- At most one centered word bubble; another word replaces its contents. Outside tap or Escape dismisses it; no visible close button.
- No mascot placement was accepted for this reading screen.

Both themes share layout and behavior. Cream uses deeper rose `#914F50` for active controls as a readability proposal; markers retain brand rose. Level-based highlighting remains a product decision; the mock uses fixed synthetic sentences and hints.

Verified 2026-12-05 in Chrome at 320px, 390px and 820px comparison widths: both themes, six sentences across all four view states, exclusive switches, persistent selection, highlights, bubble dismissal and image decoding. Phone panels are 700px tall. These checks do not establish fit for arbitrary future content or every device height.

## Selected hangman reference

[Wifi hangman](2026-12-05/hangman-wifi.html) · [Source fragment](2026-12-05/hangman-wifi.fragment.html)

Keep Wifi’s changing reactions, heart-balloon popping loss sequence and small heart hints that reveal random missing letters. This selected snapshot is preserved unchanged; it predates the consolidated theme tokens.

## Sources and retired iterations

Original assets: [Bocaditos Figma](https://www.figma.com/design/wCGZkp5ho1ZuYfexJDC5Y8/bocaditos-de-espanol). Mascot base node 457:9685; horizontal logo node 302:2862. Original [hangman activity](https://judithsanchez.github.io/hangman-game-v2/).

Superseded song snapshots, rejected mascot layouts and exploratory color comparisons were removed from the current folder at the owner’s request. They remain recoverable in Git at commit `71565e2`. The retained set is the brand board, accepted defaults, selected hangman and current two-theme song activity.
