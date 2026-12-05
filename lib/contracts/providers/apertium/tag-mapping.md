# Reviewed Spanish Apertium mapping

Verified 2026-12-04 against [package declarations](https://github.com/apertium/apertium-spa/blob/510bbadf2054b9afea324a59850f9d7d813d9de9/apertium-spa.spa.metadix) and the [symbol glossary](https://wiki.apertium.org/wiki/List_of_symbols). These references do not pin the beta server's deployed model.

| Tags | Canonical handling |
| --- | --- |
| n, np; vblex, vbser, vbhaver, vbmod; adj; adv, preadv; prn, rel; det, predet, detnt; pr; cnjcoo, cnjsub, cnjadv; ij; num | POS; verb subclasses normalize to VERB; native evidence retains source distinctions |
| f, m, nt, mf | Gender; mf is explicitly MASCULINE_OR_FEMININE, not unknown |
| sg, pl, sp | Number; sp is SINGULAR_OR_PLURAL |
| p1, p2, p3 | Person on applicable verb/pronoun components |
| inf, ger, pp | Nonfinite form; pp also records past nonfinite time |
| pri, pii, ifi, fti, cni, prs, pis, fts, imp; supplemental pmp | Spanish mood/tense; imperative has no finite tense; conditional follows the existing indicative/conditional product convention |
| def, ind, dem, pos, itg, rel; supplemental qnt, excl, neg, pers | POS-dependent article/determiner/pronoun/adjective/adverb type; ind is an article only with un/uno |
| enc, pro, tn, ref | Pronoun placement and reflexivity; no inference about a sentence's selected referent |
| aa, nn, an | Animacy on noun/pronoun components |
| ant, cog, top, loc, al | Proper-noun subtype; loc follows the Spanish package's proper-name usage |
| acr | Noun acronym flag; absence remains unknown |
| sup; supplemental pst, comp, sint | Degree and synthetic comparison formation on adjectives; applicable degree on adverbs |
| ord | Ordinal numeral or adjective type according to POS |
| predet, detnt | Predeterminer flag / explicitly neuter agreement |
| supplemental nom, acc, dat, prp | Pronoun case |
| apos, sent, cm, lpar, rpar, lquest, web | Recognized nonlexical symbols; no independent dictionary candidate |
| supplemental org | Known organization-name tag; unprojected until an organization subtype is added |

A recognized tag may still be unmapped for an incompatible POS or unsupported bundle. The mapper tracks consumption and conflicts, so an enum match is not proof of complete conversion. Multiple lexical units separated by + remain separate components; they are not flattened into one dictionary analysis.

[Zod tag inventory](tags.ts) · [Raw lexical-unit contract](raw/lexical-unit.ts) · [Audit research](../../../../.ai/research/grammar-tag-mappings.md)
