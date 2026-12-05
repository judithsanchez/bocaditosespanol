---
status: backlog
branch: null
updated: 2026-12-05
---

# Implement the approved song activity frontend

## Outcome and scope

Implement [Quiet editorial v1](../../docs/design/ui/song-activity.md) using [CSS tokens](../../styles/tokens.css) and original SVG artwork. Preserve the [approved mockup](../../docs/design/references/2026-12-05/song-activity-themes.html) unchanged. This task is requested planning, not authorization to build or deploy the frontend now.

## Done when

- [ ] Frontend shell and content integration scope agreed before implementation; preserve TypeScript/npm and plain CSS.
- [ ] Dark and Cream match the frozen mock's geometry, typography, logo, rose markers and supporting separators at 320 × 700 and 390 × 700, plus responsive desktop.
- [ ] One sentence per view, right-aligned song credit and arrow/counter navigation; no video, text input or extra headings.
- [ ] One enum controls none/Translation/Literal/Context; exclusive, initially off, preserved between sentences.
- [ ] Either translation hides markers; Context retains them. One centered bubble supports multiple lemma meanings, outside dismissal and Escape; stale hints close on navigation/translation.
- [ ] All controls have accessible names, visible focus and useful tap targets; bubble focus restoration and keyboard operation verified without an on-screen keyboard.
- [ ] Long metadata, longest supported content, small-height phones, safe areas, zoom/text scaling and missing data evaluated. No concealed overflow, truncation or unreadably small text; unresolved fit constraints require review.
- [ ] Both themes compared visually across all six reference sentences, four view states and single/multiple-meaning bubbles; original frozen mock retained.
- [ ] Relevant existing checks pass and owner reviews the rendered implementation; no deployment implied.

## Current checkpoint

Design accepted; token foundation and specification saved. Product frontend remains absent. The prototype contains synthetic examples, not backend integration.

## Next step

When implementation is requested, inspect current contracts and agree frontend shell/content adapter and overflow policy before building.

## Verification

Historical prototype checks: 2026-12-05, both themes at 320/390px phone widths and 820px comparison width, six sentences × four states. These are not production frontend checks. Future implementation must verify the criteria above.

## Research

No new external research. [Product intent](../knowledge-base/product-intent.md) and [UI baseline](../../docs/design/ui/README.md) govern scope.

## Knowledge impact

[Design principles](../knowledge-base/design-principles.md) link the canonical specification.

## Delivery

Backlog only; not implemented, committed as a frontend, or deployed.
