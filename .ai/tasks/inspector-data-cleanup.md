---
status: done
branch: codex/data-model-design
updated: 2026-12-05
---

# Clean mapped word inspection

## Outcome and scope

Apply owner UI feedback: compact word/status/source pills, visible meaningful information without accordions/JSON/disclaimers, preserved grammar/native evidence and song occurrences, no routing editor, verb-only conjugations and appropriate noun/adjective inflections. Diagnose por dictionary failure and allow bounded recovery. Verify durable dictionary contracts exclude temporary source/report fields. No AI, database migration, permanent dictionary cache, commit or push.

## Done when

- [x] Word list and token modal use compact readable information, no JSON/accordion/routing controls.
- [x] Unsupported/empty paradigms are omitted; verbs and inflected nouns/adjectives use appropriate labels.
- [x] Dictionary errors distinguish unavailable transport from absent words; failed requests can recover.
- [x] Existing checks and browser verification pass; write boundaries documented/tested.

## Current checkpoint

Replaced the accordion/raw-dump UI with compact word cards, status/source pills, readable mapped grammar, separated lexical meanings/references and highlighted occurrences. Conjugations are restricted to available verb paradigms; noun/adjective forms are inflections. Removed unused legacy rendering and planning/routing controls. Kaikki failures retain safe categories and retry after cooldown; the inspector uses a larger TCP attempt window. Durable contracts now enforce lowercase NFC and reject temporary raw/occurrence fields. There is still no database writer.

## Research

[Kaikki research](../research/kaikki-spanish-dictionary.md), [cache follow-up](kaikki-cache-reliability.md), [word mapping decisions](../knowledge-base/word-mapping-decisions.md).

## Next step

Owner can review the running refreshed inspector, left on the por word card. Durable caching and semantic dictionary acceptance remain separate follow-ups.

## Verification

266 tests / 16 suites passed with network denied; strict typecheck, formatting, structure and diff checks passed. Added recovery/Retry-After tests, strict durable-field/casing tests and form-reference/meaning separation checks. Live browser: 654 dictionary entries loaded without reported failures; por shows its 19 senses and occurrences with zero accordion/JSON/routing controls and no conjugation button. Verified ver conjugation tables, selected ven grammar and the sentence-token modal; no browser console errors. Server restarted and left running on loopback.

## Delivery

Local only; no commit/push requested.

## Attempts and findings

- The initial network probe failed with ETIMEDOUT; later default and extended-window requests succeeded, so the original exact network cause is not established. Indefinite failed-result caching was confirmed and removed.
- One new persistence test originally used a fixture with no forms; corrected it to include a real synthetic written-form/analysis before asserting uppercase rejection. Full suite then passed.
- Browser review exposed form-reference descriptions under meanings; moved them to grammar reference pills and omitted redundant headword forms.

## Knowledge impact

Updated runtime/provider documentation, storage boundaries, word mapping decisions, inspector instructions and the cache backlog. No database columns or source reports were persisted. Definitions/English-equivalent reconciliation remains pending.
