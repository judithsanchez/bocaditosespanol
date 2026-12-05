---
status: complete
created: 2026-12-04
last_checked: 2026-12-04
---

# Spanish provider grammar tags

Task: [grammar tag audit](../tasks/grammar-tag-audit.md). Scope: deterministic interpretation of Apertium Spanish and the pinned UniMorph Spanish snapshot; not contextual sense selection or AI enrichment.

## Sources

- [Apertium symbol glossary](https://wiki.apertium.org/wiki/List_of_symbols), checked 2026-12-04: POS, gender/number, mood/tense, clitic and degree meanings. Language packages can specialize tags.
- [Spanish source dictionary](https://github.com/apertium/apertium-spa/blob/510bbadf2054b9afea324a59850f9d7d813d9de9/apertium-spa.spa.metadix): package-specific symbol declarations. This reference commit does not pin the public beta analyzer.
- [UniMorph schema](https://unimorph.github.io/doc/unimorph-schema.pdf), draft v2 (2016), checked 2026-12-04: polarity, politeness, aspect and complex-feature operators. Formal/informal address is not lexical slang/register.
- [Pinned Spanish dataset README](https://github.com/unimorph/spa/blob/b9655efb0e5ce0f99809badaa7f4e93017ab8430/README.md): LGSPEC1/-ra and LGSPEC2/-se imperfect variants.
- Installed checksum-pinned public TSV: 1,196,245 rows, 164 distinct feature bundles, 34 semicolon-delimited tokens. This is a complete inventory of this snapshot, not all future UniMorph data.

## Findings and limits

Apertium mf/sp specify combined gender/number possibilities, not absent information. UniMorph PRO segments encode attached pronouns; their person/number must not overwrite the verb's subject. Some V + pronoun bundles omit the base verb form; do not invent an infinitive from spelling. Spanish imperfect-subjunctive variants imply an imperfect tense even without IPFV.

UniMorph's general schema uses + for conjunction, not disjunction. The Spanish snapshot contains MASC+FEM, FEM+MASC and one MASC+MASC bundle: preserve these for review rather than automatically interpreting every plus sign as 'or'.

A tag inventory and Zod validation can detect unfamiliar tags, malformed bundles and unsupported canonical values. They do not guarantee semantic correctness or prevent future provider changes. Unknown tags must remain visible and excluded from automatic clean candidate projection.

## Implemented outcome and verification

Spanish mapping v2 adds canonical feature schemas and literal-preserving TypeScript feature types, raw lexical/bundle validation, documented tag inventories, attached-pronoun isolation, lowercase canonical morphology identities, and a deduplicated tag-review queue. Unknown well-formed source tags are retained; uncertain candidates are not projected as clean independent dictionary analyses.

Full pinned-file audit: 21 invalid rows excluded; 164 distinct valid-row bundles mapped; 158 fully consumed, representing 1,189,778 rows. Six bundles / 6,446 rows remain unresolved for the three combined-gender tokens described above. Zero unseen tag tokens. This is mapping coverage, not an accuracy or lexical-coverage benchmark.

Apertium source inspection covered all 69 declared tags and 476 distinct right-side tag sequences. Right-side sequences may contain several lexical units and are not equivalent to individual runtime components. Direct single-component probes and regression tests cover documented subtypes and preserve multi-component boundaries. Punctuation/URL symbols remain outside lexical candidates. Supplemental global tags are documented separately; no claim covers all language packages.

256 tests / 16 suites passed with network denied and strict typecheck passed. No song/provider-data requests or paid AI were run. No persistent database schema migration or accepted dictionary writes occurred.
