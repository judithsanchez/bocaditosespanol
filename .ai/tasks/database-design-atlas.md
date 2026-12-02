---
status: done
branch: codex/data-model-design
updated: 2026-12-02
---

# Database design atlas and final gap review

## Outcome and scope

User requested formal database and interaction charts suitable for understanding and maintained documentation, plus a review of missing decisions and an honest completion statement. Follow up the completed [schema workshop](database-model-design.md); do not reopen deferred workflow optimization or change runtime/prompts/providers.

## Done when

- [x] Review missing product decisions and record the user's answer.
- [x] Save a canonical, numbered diagram set covering all 23 Prisma models and database interactions.
- [x] Validate diagrams against schema fields/relationships and render them successfully.
- [x] Distinguish completed design, implementation work and explicitly deferred scope.
- [x] Publish the documentation/diagrams under the user's continuing publication instruction.

## Current checkpoint

D37 accepted 2026-12-02: when independent word identity or POS remains uncertain, keep the word analysis temporary rather than creating a provisional dictionary entry. No persistent word/sense/song-word record is created from that uncertainty. Supported sentence translations remain subject to existing activity readiness; provider failure is not an accepted unresolved result.

The existing dictionary identity schema requires a supported lemma and POS; no schema change is needed for this choice. Temporary interpretation already supports UNRESOLVED/UNSUPPORTED without selecting a dictionary analysis. The remaining review items concern implementation/provider verification, not unanswered current-scope product choices.

## Next step

The diagram/documentation work is complete. Use the existing tool-first implementation backlog when runtime integration is requested; no further current-scope product question is pending. Publication is verified separately through Git.

## Verification

Verified 2026-12-02: all 11 Mermaid charts rendered successfully. ER parity checks matched all 23 named models, 118 scalar fields (including nullability) and 40 relationships, including 11 logical implicit many-to-many relations. SVG previews were inspected; the evidence chart was changed to a vertical fan-out and long sequence messages were wrapped to resolve a clipped label and improve readability. Three focused D37 checks confirmed temporary UNRESOLVED/UNSUPPORTED results can preserve sentence translations while UNKNOWN dictionary POS is rejected.

Documentation checks passed for 124 local links, Markdown fences, SVG XML, scoped files, whitespace and likely-secret patterns. No source/runtime/schema change or database/AI access occurred. The application suites were not rerun for documentation/export changes. Previous schema validation belongs to the workshop record; diagrams do not establish application behavior.

Rendering tooling: CLI 11.12.0 in an isolated temporary directory on Node 20.19.0. The first npm-exec attempt failed because a transitive Babel tarball returned 404; pinning that temporary dependency to helper-validator-identifier 7.27.1 allowed installation. Puppeteer emitted a deprecation notice; no project dependencies were changed. Initial sequence rendering rejected literal semicolons in message text; replacing them with commas resolved parsing. Mermaid source is authoritative; SVGs are optional exports, as clarified with the user.

## Knowledge impact

Update the canonical decision register and link the atlas from existing schema documentation.

## Delivery

Previous schema baseline is `e64175a`. This checkpoint publishes the atlas and D37 under the user's continuing instruction to commit/push documentation and diagrams. No merge or deployment. Git verification establishes the publication result.
