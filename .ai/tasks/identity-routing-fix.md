---
status: done
branch: master
updated: 2026-12-05
---

# Correct first-stage identity routing

## Outcome and scope
Preserve mapped compound readings, exclude reviewed English passages by occurrence, and verify the first-stage count. No AI, tests, commits or database writes.

## Done when
- [x] Typed ordered decompositions survive reconciliation without becoming competing lexical candidates.
- [x] Both identity and lexical review respect occurrence exclusions; review receives component lemmas.
- [x] English passage annotation covers both later occurrences in the selected song.
- [x] Live inspector and updated count verified, with provider limitations recorded.

## Current checkpoint
Typecheck, format, structure and diff checks passed. Browser shows al as recognized a + el. All four inspected compound forms are absent from identity recovery. Seventeen occurrences are excluded (opening count-in, vocalization and two later English passages).

## Next step
Inspect remaining provider failures before treating the ready queue as a final total. Latest run: 18 ready first-stage forms, 40 forms with provider failures and 6 unchecked forms overall. Seven identity-less forms are held for retries/checks, not sent to AI. No blanket cache clearing performed beyond the documented inspector restart.

## Knowledge impact
Clarification contract README updated. No automatic language detection claimed.

## Delivery
Uncommitted, no tests or AI calls.
