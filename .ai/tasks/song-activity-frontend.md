---
status: done
branch: master
updated: 2026-12-05
---

# Implement the approved song activity frontend

## Outcome and scope

Implement [Quiet editorial v1](../../docs/design/ui/song-activity.md) using [CSS tokens](../../styles/tokens.css) and original SVG artwork. Preserve the [approved mockup](../../docs/design/references/2026-12-05/song-activity-themes.html) unchanged. Implementation authorized on 2026-12-05: add the song catalogue and sentence activity using mock data until endpoints are supplied. Reuse canonical Zod contracts and inferred types; Prisma remains the persistence model. The owner subsequently requested committing and pushing this frontend work; deployment is excluded.

## Done when

- [x] Frontend shell and content integration scope agreed before implementation; preserve TypeScript/npm and plain CSS.
- [x] Song catalogue opens every mock song and all its sentences, with return navigation and replaceable asynchronous data source.
- [x] Mock data validates against existing shared Zod schemas; no duplicate domain interfaces/types or Prisma client in browser.
- [x] Dark and Cream match the frozen mock's geometry, typography, logo, rose markers and supporting separators at 320 × 700 and 390 × 700, plus responsive desktop.
- [x] One sentence per view, right-aligned song credit and arrow/counter navigation; no video, text input or extra headings.
- [x] One enum controls none/Translation/Literal/Context; exclusive, initially off, preserved between sentences.
- [x] Either translation hides markers; Context retains them. One centered bubble supports multiple lemma meanings, outside dismissal and Escape; stale hints close on navigation/translation.
- [x] All controls have accessible names, visible focus and useful tap targets; bubble focus restoration and keyboard operation verified without an on-screen keyboard.
- [x] Long metadata, longest supported content, small-height phones, safe areas, zoom/text scaling and missing data evaluated. No concealed overflow, truncation or unreadably small text; unresolved fit constraints require review.
- [x] Both themes checked across all six reference sentences and four view states; representative layouts and single/multiple-meaning bubbles visually compared with the frozen reference, which remains unchanged.
- [x] Relevant implementation checks pass and rendered implementation is available for owner review; global failures outside this change are reported. Owner visual acceptance and deployment remain separate delivery facts.

## Current checkpoint

Implementation complete in `frontend/`: three synthetic catalogue songs, twelve sentences, original logo, shared theme tokens, accessible word bubbles, exclusive supporting views, unavailable context and browser navigation. Domain types are imported directly from existing Zod contracts; mock and future endpoint data cross the same validation boundary. No Prisma/browser integration or new domain schema was created.

The owner confirmed short sentences and no activity scrolling. Verified readable layouts at phone sizes; an explicit space-needed state handles too little room, including 200% root text scaling. No hidden overflow or font shrinking is used. Catalogue scrolling remains available for growing collections.

## Next step

The owner reviewed the UI and requested refinements, now implemented. Connect the two source loaders when the owner supplies the endpoints. Do not infer endpoint readiness from concurrently added backend files. The owner has authorized commit/push; no deployment is included.

## Verification

2026-12-05, Node **20.19.0**:

- Initial typecheck, formatting and structure baseline passed before implementation.
- Final `npm run typecheck` passed (core plus frontend); `npm run build` passed, producing a static client bundle of about 89 KB JavaScript / 24 KB gzip and 9 KB CSS.
- Focused Prettier check passed for `frontend/`, Vite config, frontend tsconfig, package files and the changed structure checker. Final global `npm run format:check` reported 15 formatting failures in concurrently added `lib/api/` and `lib/contracts/api/` files. Those unrelated files were not reformatted.
- `npm run check:structure` passed; frontend Markdown is now included. `git diff --check` passed. The frozen reference files and token values are unchanged.
- Chrome: all three songs and twelve sentences reached; six reference sentences × four states × both themes checked at 320 × 700 and 390 × 700 CSS viewport sizes. Desktop width retains the narrow reading column. Representative screenshots compared with the original interactive reference.
- All four states fit without document scrolling, with stable footer positioning. Translation/Literal markers disappear while words remain tappable; Context retains markers. Supporting selection survives sentence navigation, including an unavailable Context sentence.
- First/last navigation boundaries, reload, browser Back/Forward, return-link focus, single/multiple meanings, stale hint dismissal, Escape/focus restoration and accessible names verified. No text entry required; final browser error log empty.
- 320 × 567 short-phone layout and a temporary 110-character title fit. 320 × 320 insufficient-height state and 200% root text-size fallback verified without horizontal/vertical scrolling. Temporary probes removed. Safe-area insets inspected in CSS; physical notched-device behavior is not claimed.
- No automated tests or test files created or run, per owner policy. Manual browser interaction and focused command validation only.

## Owner refinements

- Owner-requested cleanup removes the footer slogan, visible logo name and placeholder artist labels; theme choices read Light/Dark. Added the explicit rule against unrequested product copy/decorations.

- Left/Right keys navigate sentences with bounds and supporting-view preservation.
- A second click anywhere, Enter or Escape dismisses the word bubble; Tab/Shift+Tab moves naturally between words and controls. Focus restoration, an assistive close action and dialog instructions are included.
- Shared thin, open hand-drawn focus outlines cover controls in both themes. Catalogue focus circles only “Read song” and accents the title; the whole row remains clickable.
- Browser interactions, focused formatting and frontend builds passed after these refinements.

## Attempts

- Enlarged-text probe exposed horizontal overflow in the bottom controls. Extended the existing space check to horizontal overflow; the final 390 × 700 viewport at 200% root text size shows the explicit return-to-songs fallback with equal document/viewport dimensions.
- Reference comparison caught the need to retain word taps when translation hides markers, and the reference's font-smoothing setting. Corrected both without changing the frozen mock.

## Research

Vite compatibility checked against [official documentation](https://vite.dev/guide/) and the installed package engine requirement. No separate provider research was needed. [Product intent](../knowledge-base/product-intent.md) and [UI baseline](../../docs/design/ui/README.md) govern scope.

## Knowledge impact

[Frontend guide](../../frontend/README.md) owns setup and endpoint handoff; architecture, design principles, UI spec and project entry points now identify the mock-backed UI. A sanitized local runbook was added to personal-codex; its unrelated worktree changes prevent committing/pushing. The project-learning capture for “Build mock-backed UIs against shared runtime contracts” is queued by the helper for the same reason.

## Delivery

Owner reviewed the implementation and requested commit/push on 2026-12-05. This delivery includes the frontend and its documentation only; concurrent backend work remains outside the commit. No deployment is included. Git history and the final push result establish publication status.
