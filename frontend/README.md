# Local admin song catalogue and activity

Owner-confirmed admin UI, connected to the local database on 2026-12-05. TypeScript, Vite and plain CSS preserve the [approved design](../docs/design/ui/song-activity.md), tokens and original logo. The runnable frontend contains no synthetic song fixtures or mock fallback. The frozen HTML design reference remains historical documentation.

## Run

Use Node 20.19.0 (`.nvmrc`) and the root npm lockfile. With the existing local database configured, run:

```sh
npm run db:start
npm run api:admin
# In another terminal:
npm run dev
```

Open <http://127.0.0.1:4326/>. Use that exact loopback origin for the admin API's allowlist. First-time database installation is documented in the [database guide](../lib/database/README.md). Stop your commands with Ctrl-C. `npm run build` creates ignored `dist/frontend/`; `npm run preview` serves it on 4326 after stopping the dev server and still needs the admin API.

## Data flow

[song-source.ts](data/song-source.ts) uses [createAdminReadClient](../lib/api/client/read-client.ts) on loopback 4328. Requests and responses are validated through canonical Zod contracts. Prisma and server modules never enter the browser. Domain types come from the shared API schemas, including AdminSong and AdminActivity; saved admin activity is not converted into a learner contract.

| UI | Admin read |
| --- | --- |
| Catalogue, including drafts | `/api/v1/admin/songs`, following every cursor |
| Sentence, Translation, Literal, Context | `/api/v1/admin/songs/{id}/activity`, following all offsets |
| Selected word meanings | `/api/v1/admin/dictionary/entries/{id}` and `/senses`, following every cursor |

Activity pages stay pinned to the first returned source revision and translation run. A run change during an initially untranslated load is rejected rather than mixing pages. All sentences load before opening the activity, so arrows and the counter cover the full saved revision. Natural and literal translations can be absent independently; their switches are disabled when missing. Context uses the saved optional explanation directly, without inventing a learner level. Empty songs, missing source revisions and API/database failures show explicit states and never demo data.

Tokens with exact dictionary links or saved colloquial-spelling associations to accepted entries are tappable. The original spelling remains in the sentence; associated bubbles show original → standard form, with “suggested” for unconfirmed admin associations. On selection, accepted senses are fetched and displayed one per bubble page. These are dictionary alternatives, not a contextually selected meaning; AI candidate senses are not presented as accepted meanings. Candidate spelling associations are distinct from candidate meanings. Read errors can be retried by reopening the word. Resolved entries are cached only for the current activity and cleared on departure. Requests are aborted on route changes or bubble dismissal; request-generation guards prevent stale responses from reopening a closed bubble or replacing a newer screen.

This local admin view reads saved content without starting providers, AI processing or writes. No browser storage, credentials or persistent browser cache is used. Review flags and run status remain in the canonical response; this reading screen is not a translation approval workflow. The API is local-only and has no production authentication. No hosting is introduced.

## Navigation and interaction

The catalogue uses `#/songs`; each song has a `#/songs/<id>` link. Refresh, browser Back/Forward and the logo return link work without server routes. The asynchronous route revision prevents an older request from replacing a newer selection. Loading, empty catalogue, unknown song and request/validation failure states are present.

Left and Right arrow keys move to the previous and next sentence, stopping at the first/last sentence. Navigation preserves the supporting view and closes any word bubble. Modified arrows and editing controls retain their normal keyboard behavior.

Activity state is in memory: one sentence at a time, one supporting view, initially off and preserved across sentence navigation. Translation and Literal hide markers while words remain tappable, matching the reference. Navigation or changing supporting views closes stale hints. The single nonmodal meaning dialog receives focus and exposes all saved accepted dictionary meanings. Escape, Enter outside a meaning-arrow button, or a click outside the meaning controls dismisses it and restores word focus. A transparent dismissal layer prevents that click from activating a control underneath. Word meanings use previous/next arrows, one saved sense per page. Clicking those arrows or activating them with Enter/Space keeps the bubble open. Left/Right browse meanings while the bubble is open. Tab enters the meaning controls; leaving them dismisses the bubble, and Shift+Tab from the panel returns to the preceding word/control. Escape and other clicks dismiss and restore word focus. Enter/Space opens a focused word. The dialog has an accessible name, dismissal instructions, a native close action for assistive technology, and a visible keyboard focus indicator.

Keyboard focus uses one shared hand-drawn treatment across links, buttons, switches and the meaning dialog: an open oval for controls and a roomy irregular frame for the meaning dialog. Catalogue links highlight their title and circle only “Read song,” while the whole row remains clickable. Both inherit the theme action color; forced-color mode retains a system outline.

Owner-requested presentation, 2026-12-05: the catalogue header shows only the original logo icon, the theme choices read “Light” and “Dark,” and there is no footer slogan. Placeholder artist labels are omitted from the catalogue and activity; artist metadata remains in the admin response.

Dark is the default. The catalogue's Light/Dark controls change theme for the current page session; reload returns to Dark. No browser storage, theme persistence or learner progress is written.

## Viewport policy

Owner confirmation, 2026-12-05: short sentences, no activity scrolling. The activity uses the dynamic viewport, safe-area insets and the approved readable text sizes. Content that cannot fit produces an explicit space-needed state rather than clipped text, smaller fonts or splitting the sentence. Normal supported phone layouts show the full sentence and selected supporting block. The catalogue may scroll as its collection grows.

The [integration task](../.ai/tasks/admin-ui-database.md) records live-database verification. The [original UI task](../.ai/tasks/song-activity-frontend.md) records historical mock-era visual checks. No deployment is included.
