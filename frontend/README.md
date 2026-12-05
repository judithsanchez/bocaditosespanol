# Song catalogue and activity

Local frontend implemented 2026-12-05. TypeScript, Vite and plain CSS; no framework, API route, database writer, external request or saved learner progress. The [approved specification](../docs/design/ui/song-activity.md), [tokens](../styles/tokens.css) and original logo govern the design. The frozen mock remains unchanged.

## Run

Use Node 20.19.0 (`.nvmrc`) and the root npm lockfile. After `npm ci`, run `npm run dev` and open <http://127.0.0.1:4326/>. Stop with Ctrl-C. `npm run build` creates ignored `dist/frontend/`; `npm run preview` serves it on the same port after the dev server stops. `npm run typecheck` includes frontend checking; formatting and structural commands include this directory. No tests are installed or run.

## Data and endpoint handoff

[song-source.ts](data/song-source.ts) is the only data boundary. Replace its two private loader bodies with endpoint requests when the owner supplies endpoints; retain response validation and the public method signatures. No endpoint URLs, authentication policy or response envelopes have been guessed.

| Source method                                    | Canonical contract                                                                     | Screen                                                                                 |
| ------------------------------------------------ | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `listSongs(): Promise<SongResponse[]>`           | [songResponseSchema](../lib/contracts/song/song-response.ts), validated as an array    | Catalogue titles (artist metadata retained in the contract)                                            |
| `getActivity(songId): Promise<ActivityResponse>` | [activityResponseSchema](../lib/contracts/activity/response.ts), with matching song ID | All returned sentences, translations, learning insights and available word occurrences |

Types are imported directly from the existing Zod-inferred exports. There is no handwritten `Song`, `Sentence`, word DTO or parallel schema in the frontend. [Prisma](../prisma/schema.prisma) owns persistence, and the existing Zod response projections own the browser boundary. Prisma and database modules never enter the browser bundle. The only UI union is the supporting-view selection.

The mock JSON contains three synthetic songs and twelve sentences. The first six reproduce the frozen mock's text; the other songs use short original examples. UUIDs and unpublished video identifiers are demo-only. Word spans and dictionary projections validate through the same schemas as future responses. One sentence deliberately lacks context to exercise the unavailable control. `available` word occurrences determine hint eligibility; no learner-level algorithm is invented.

The existing activity response requires both translations. Missing translations therefore fail validation and show a retry state; the frontend does not invent text or weaken the schema. Nullable `learningInsight` disables Context with an accessible reason. If future endpoints expose partial translation results, adapt the shared contract deliberately before connecting them.

## Navigation and interaction

The catalogue uses `#/songs`; each song has a `#/songs/<id>` link. Refresh, browser Back/Forward and the logo return link work without server routes. The asynchronous route revision prevents an older request from replacing a newer selection. Loading, empty catalogue, unknown song and request/validation failure states are present.

Left and Right arrow keys move to the previous and next sentence, stopping at the first/last sentence. Navigation preserves the supporting view and closes any word bubble. Modified arrows and editing controls retain their normal keyboard behavior.

Activity state is in memory: one sentence at a time, one supporting view, initially off and preserved across sentence navigation. Translation and Literal hide markers while words remain tappable, matching the reference. Navigation or changing supporting views closes stale hints. The single nonmodal meaning dialog receives focus and exposes all supplied lemma meanings. Enter, Escape or another click anywhere (including inside the bubble or on the same word) dismisses it and restores word focus. A transparent dismissal layer prevents that click from activating a control underneath. Tab/Shift+Tab dismiss and move directly to the next/previous control relative to the word, without a focus trap. Enter/Space opens a focused word. The dialog has an accessible name, dismissal instructions, a native close action for assistive technology, and a visible keyboard focus indicator.

Keyboard focus uses one shared hand-drawn treatment across links, buttons, switches and the meaning dialog: an open oval for controls and a roomy irregular frame for the meaning dialog. Catalogue links highlight their title and circle only “Read song,” while the whole row remains clickable. Both inherit the theme action color; forced-color mode retains a system outline.

Owner-requested presentation, 2026-12-05: the catalogue header shows only the original logo icon, the theme choices read “Light” and “Dark,” and there is no footer slogan. Placeholder artist labels are omitted from the catalogue and activity; canonical artist metadata remains in the mock contracts.

Dark is the default. The catalogue's Light/Dark controls change theme for the current page session; reload returns to Dark. No browser storage, theme persistence or learner progress is written.

## Viewport policy

Owner confirmation, 2026-12-05: short sentences, no activity scrolling. The activity uses the dynamic viewport, safe-area insets and the approved readable text sizes. Content that cannot fit produces an explicit space-needed state rather than clipped text, smaller fonts or pagination. Normal supported phone layouts show the full sentence and selected supporting block. The catalogue may scroll as its collection grows.

The [task record](../.ai/tasks/song-activity-frontend.md) contains browser and command verification evidence. Real endpoint integration and owner visual review are separate follow-ups; no deployment is included.
