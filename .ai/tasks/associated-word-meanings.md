---
status: done
branch: master
updated: 2026-12-05
---

# Follow saved word associations in dictionary reads

## Outcome and scope

Owner requests original spellings such as vola’o to link to the associated standard word and meanings for admin and learners. Admin can show suggested associations; learner reads use confirmed associations. Apply the owner's confirmation to the existing lexical colloquial-spelling proposal for this example. No fuzzy matching, names/typo inference, AI calls, unrelated publication or deployment.

## Done when

- [x] Shared resolution follows saved colloquial-spelling links constrained to the target lemma and part of speech, retaining exact matches and original sentence text.
- [x] Admin activity exposes associated meanings and suggestion status; learner lookup and database-first reuse resolve confirmed associations.
- [x] The confirmed example is highlighted and opens its associated meanings; straight/curly apostrophes resolve consistently.
- [x] Relevant checks pass, documentation updated, concurrent admin-panel changes preserved.

## Current checkpoint

Implemented shared resolver and connected admin activity, both dictionary APIs and database-first reuse. Owner-confirmed proposal changed from CANDIDATE to ACCEPTED. Live admin and learner lookups, database reuse and reader bubble verified. Final compatibility checks passed, including preservation of exact candidate-entry visibility for admin.

## Next step

Ready for owner use; no remaining implementation work in this scope. Owner requested commit and push on 2026-12-05.

## Verification

2026-12-05:
- Both local API listeners resolve straight/curly-apostrophe forms to the same accepted adjective entry; direct standard-form lookup still retains its other lexical alternatives.
- Database-first lookup returns the associated identity and three saved meanings for both spellings.
- Existing candidate data: nine linked suggestions available to admin; zero candidate associations returned for learner use.
- Browser sentence 8: original spelling preserved, highlighted and keyboard-tappable; bubble shows association and all three paged saved meanings; Escape restores focus.
- Initial typecheck caught a removed Prisma type import still needed by a select declaration; restored before final checks.
- Final typecheck, formatting, structure (183 Markdown files / 349 contract modules), build and git diff whitespace checks passed. Both local readers restarted with final source. Exact admin candidate-entry visibility is preserved; learner filtering remains accepted-only.
- No tests or AI/provider calls. One reversible local proposal-state update was made with the owner's confirmation; no lyrics, meaning records or other proposals changed.

The reader still presents saved dictionary alternatives, not contextually selected senses. The current adjective entry has three accepted senses; confirming the spelling relation does not add missing meanings.

## Research

Existing [spelling-variant research](../research/spelling-variants.md) distinguishes saved associations from similarity guesses.

## Knowledge impact

API, database, frontend and architecture guides now describe the shared association policy. Personal runbook updated locally. Learning capture “Resolve saved spelling associations without rewriting source text” queued because the personal-codex worktree has unrelated changes.

## Delivery

Owner requested commit/push on 2026-12-05; no deployment.
