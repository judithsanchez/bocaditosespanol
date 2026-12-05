---
status: complete
created: 2026-12-01
last_checked: 2026-12-01
---

# Pronominal forms and accent-sensitive lookup

## Scope and related work

Support the [database workshop](../tasks/database-model-design.md) questions about identifying pronominal meanings and distinguishing `se` from `sé`. This is a linguistic/model assessment, not a new tool benchmark or implemented resolver. See the [design implications](../knowledge-base/database-design.md#pronominal-identity-and-accent-sensitive-lookup).

## Verified primary evidence

Checked 2026-12-01:

- [RAE/ASALE DPD: se](https://temporalweb.asale.org/dpd/se) distinguishes unaccented `se` from `sé`, the first-person singular present indicative of `saber` or second-person singular imperative of `ser`. It describes several uses of `se`, including reflexive, reciprocal, pronominal, impersonal and passive constructions. Therefore spelling identifies candidate families, but not the sentence's interpretation.
- [RAE/ASALE grammatical glossary: verbo pronominal](https://temporalweb.asale.org/gtg/verbo-pronominal) distinguishes pronominal constructions from reflexive uses. Some verbs occur only pronominally; others have pronominal and nonpronominal uses. Detecting a pronoun alone does not settle lexical identity or meaning.

## Project recommendation and limits

Preserve accents in exact lookup; allow multiple analyses for `sé`. Optional accent-insensitive search should suggest candidates without merging identities. Use programmatic candidates, lexical evidence and sentence context to identify pronominal meanings, with D15's contextual AI fallback for ambiguity or missing coverage. Do not automatically create an entry for every verb plus `se` or strip all clitics into one meaning.

No candidate tool's contextual accuracy was tested here, and these reference pages are not a selected automated dictionary API. Revisit provider coverage and normalization when choosing the morphology/contextual-analysis tool and specifying the output contract.
