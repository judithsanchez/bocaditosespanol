# English vocabulary fallback

Status: done. Created 2026-12-05.

Implement EFLLex candidates only for ELELex NOT_FOUND lemma/POS targets, joined through whole Kaikki lexical gloss and matching POS. Show English distributions separately; no Spanish level inference, AI, database writes or tests. Verify actual gabán → overcoat example and inspector rendering. Preserve prior timeline changes. No commit/push requested.

Research: [Vocabulary resources](../research/vocabulary-level-resources.md).

## Verification — 2026-12-05

Both datasets checksum-verified by setup:vocabulary. Full EFLLex parser returned AVAILABLE and live ELELex gabán/NOUN returned NOT_FOUND. Browser processed the actual song (654 dictionary entries) and displayed gabán → overcoat with C1 frequency 0.9086, one document, overall 0.0678. Left the existing inspector tab filtered to gabán and scrolled to its proxy table. Typecheck, formatting and structure checks passed; no tests or AI calls ran. No database write, migration, commit or push.

The structure checker initially rejected a JSON import inside contracts; replaced header JSON with a typed constant module. No checker bypass. Known limitations: whole-gloss candidates are not certified translations or contextual selections; unsupported English tags and unmatched phrases remain without proxy. Dataset availability is distinct from no match. Source-field data is stripped after validation.

Next: owner inspects candidates; learner-level calibration remains deferred. Knowledge updated in word-level-estimates and source research. Private operational note updated; learning capture queued because private repository has unrelated work.
