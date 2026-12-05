# Reviewed Spanish UniMorph mapping

Verified 2026-12-04 against the [schema](https://unimorph.github.io/doc/unimorph-schema.pdf) and [pinned Spanish README](https://github.com/unimorph/spa/blob/b9655efb0e5ce0f99809badaa7f4e93017ab8430/README.md). Scope is this Spanish snapshot, not every UniMorph language or schema revision.

| Tags | Canonical handling |
| --- | --- |
| N, ADJ, V | Noun, adjective, verb |
| MASC, FEM; SG, PL; 1, 2, 3 | Gender, number and person, scoped to the correct component |
| IND, SBJV, IMP, COND | Mood; COND becomes indicative + conditional under the existing Spanish product convention |
| PRS, FUT; PST + PFV/IPFV | Present/future; past perfective → preterite, past imperfective → imperfect |
| NFIN, V.CVB, V.PTCP | Infinitive, gerund, participle; finite person/mood/tense are not applicable |
| PRS/PST on nonfinite forms | Separate nonfiniteTime; not a finite tense |
| LGSPEC1, LGSPEC2 | -ra/-se imperfect-subjunctive variants; PST + SBJV + either variant → imperfect |
| PFV, IPFV | Aspect, preserved independently |
| POS, NEG | Affirmative/negative polarity |
| FORM, INFM | Address formality; not lexical register, slang or regional usage |
| ACC, DAT, PRO | Attached object feature groups; their person/number never overwrites the verb subject; missing base verb form stays unknown |
| MASC+FEM, FEM+MASC, MASC+MASC | Recognized but unresolved source combinations; retain evidence and exclude from clean candidate projection |

Raw feature syntax validates before mapping. Unknown well-formed tags survive as review evidence. Source feature groups cannot identify an attached pronoun's spelling or lemma by themselves, so none is invented.

Full-file audit: 1,196,245 rows; 21 invalid rows excluded; all 164 valid-row bundle patterns have a mapped component; 158 patterns are fully consumed. The remaining six patterns cover 6,446 rows with the gender combinations above. Mapping success does not prove lexical correctness or complete source coverage.

Run `npm run audit:morphology` after installing the pinned dataset. It verifies the checksum and reports tag-only counts; unfamiliar tags cause a nonzero exit. Known unresolved tags remain explicitly reported. No downloads, provider calls, AI or dictionary writes occur.

[Zod tag inventory](tags.ts) · [Raw bundle contract](raw/feature-bundle.ts) · [Audit research](../../../../.ai/research/grammar-tag-mappings.md)
