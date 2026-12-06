# Official UI baseline — Quiet editorial v1

Accepted by the owner on 2026-12-05, with optional video approved on 2026-12-06. The [local database-backed frontend](../../../frontend/README.md) implements the catalogue and reading activity.

- [Default mascot treatment](mascot.md): approved medium fine paper, very fine neck/arm lines, short rose eyelashes and subtle rose cheeks, with preserved visual references.
- [CSS tokens](../../../styles/tokens.css): authoritative names and values for both themes, typography and common measurements. Plain CSS, no framework dependency.
- [Song activity specification](song-activity.md): authoritative layout and behavior for implementation.
- [Optional-video mockup](../references/2026-12-06/song-activity-video.html) and [source fragment](../references/2026-12-06/song-activity-video.fragment.html): approved mobile composition; video and visible reading content recenter together. The player is an illustrative placeholder, not a working embed.
- [Preserved interactive mockup](../references/2026-12-05/song-activity-themes.html) and [source fragment](../references/2026-12-05/song-activity-themes.fragment.html): approved visual baseline, frozen at `6967085`.
- [Frontend implementation task](../../../.ai/tasks/song-activity-frontend.md): implementation evidence and endpoint follow-up.
- [Reference catalogue](../references/README.md): accepted brand and hangman references.

Use semantic tokens (`--boca-bg`, `--boca-text`, `--boca-action`) in future components. Import `styles/tokens.css` once; put `data-theme="dark"` or `data-theme="light"` on the root. Dark is the default. Light means Cream, not pure white. No theme chooser or preference persistence is implemented by this stylesheet.

Example consumer CSS:

```css
.song-activity {
  background: var(--boca-bg);
  color: var(--boca-text);
  font-family: var(--boca-font-interface);
}
```

The reference's standalone styles intentionally stay embedded: changing tokens must not silently rewrite the approved screenshot/reference. Future intentional design changes update tokens, specification and a new reviewed reference together. Do not accumulate alternative numbered specs or stacks of CSS overrides. The screenshot board is mood evidence, not a source for redrawing assets.

## Assets

[Logo symbol](assets/logo-symbol.svg) retains the original geometry from Figma horizontal-logo node 302:2862 and uses `currentColor`. Inline it with `color: var(--boca-logo)`; an external image does not inherit the page's currentColor. [Warm-grey mascot](assets/mascot-warm.svg) retains base node 457:9685 geometry, with only body/detail recoloring; preserve original eyes and other colors. This flat SVG is the geometry source; the accepted [medium-paper finish](mascot.md) still needs production asset application. No mascot is required on the reading screen.

Both are extracted from the assets already used in this design session, not newly generated artwork. Source: [Bocaditos Figma](https://www.figma.com/design/wCGZkp5ho1ZuYfexJDC5Y8/bocaditos-de-espanol). Do not substitute an emoji, generated logo or approximate character.
