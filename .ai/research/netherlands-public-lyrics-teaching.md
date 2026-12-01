---
status: complete
created: 2026-12-01
last_checked: 2026-12-01
---

# Dutch legal exposure: public lyric-based teaching

## Purpose and scope

Assess a Netherlands-based operator offering free Spanish lessons to anyone on a public website, using YouTube embeds and LRCLIB lyrics. Lyrics remain in memory; progress and independent vocabulary persist. This is sourced preliminary research, not legal clearance or a prediction of enforcement. No lawyer reviewed the proposed screens.

## Related work

- [Lyrics decision](../knowledge-base/decisions/lyric-retention.md): accepted retention policy and fragment mitigation direction; not implemented.
- [YouTube and synchronized lyrics](youtube-synchronized-lyrics.md): API research and unresolved provider permissions.

## Findings and evidence

Sources below were checked on 2026-12-01.

### Public educational use

Free access and an educational purpose do not automatically authorize public lyric display. The Dutch digital teaching provisions expressly address an educational institution's responsibility and an electronic environment restricted to students and teaching staff. Public registration alone does not establish eligibility. Other exceptions require their own assessment.

Source: [Dutch implementation, Articles 12(5) and 16(5)](https://zoek.officielebekendmakingen.nl/stb-2020-558.html). The official consolidated Auteurswet endpoint failed during research; this source is the enacted amendment, not a verified full consolidation.

### Short excerpts versus a whole song shown sequentially

Dutch quotation rights require a qualifying purpose, proportionality, lawful publication and attribution. There is no automatic safe word or line count. A limited excerpt supporting original explanation is a stronger candidate than a complete interactive lyric display. This comparison is an inference, not a ruling about Bocaditos. Showing every line sequentially should not be treated as permission to reproduce a whole song.

Source: [Dutch quotation guidance](https://auteursrechten.nl/faq/wat-is-het-citaatrecht/). The CJEU also held that even an 11-word extract can reproduce protected expression, depending on originality: [Infopaq, C-5/08, paragraphs 45–51](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX%3A62008CJ0005).

### Memory and access are not permissions

Transient handling reduces retained content but does not itself authorize display. Temporary-copy exceptions have conditions, including lawful use or qualifying intermediary transmission. API availability and a YouTube embed do not establish a separate right to reuse lyric text. LRCLIB's underlying lyric permissions remain unresolved in the linked API research.

Source: [Dutch permitted-use checklist](https://www.auteursrecht.nl/Auteursrechtgids/Checklist-toegestaan-gebruik).

### Financial exposure

Removal is not a guaranteed endpoint: compensation for past use can remain at issue. EU enforcement rules permit damages based on prejudice or, where appropriate, licensing fees; zero revenue does not imply zero damages. No reliable probability or comparable lyrics-app award was established.

Source: [Directive 2004/48, Articles 13–14](https://eur-lex.europa.eu/legal-content/en/ALL/?uri=CELEX%3A32004L0048).

Dutch first-instance IP cost guidance effective 1 February 2026 gives indicative lawyer-cost ceilings of EUR 7,200 for simple interim proceedings and EUR 9,600 for simple ordinary proceedings. Very simple cases use the ordinary cost scale. These are not automatic awards or total liability caps: damages, own representation and other expenses are separate; exceptional departures are possible.

Source: [Dutch judiciary IP cost guidance](https://www.rechtspraak.nl/binaries/content/assets/ao/indicatietarieven-ie-rechtbanken-febr-2026.pdf).

## Options and implications

Accepted direction: use fragment-based presentation as an intended additional mitigation, alongside memory-only lyrics. Its legal effectiveness is unverified. Prefer a genuinely limited excerpt needed for a particular language explanation, original teaching content and independently written practice examples. Avoid treating successive fragments that expose a whole song as equivalent to limited quotation. Attribution is a condition, not permission by itself.

The exact excerpt policy, cumulative coverage across lessons, translation/manipulation rights and source permissions require review before public release. Explicitly licensed content is a clearer route for the full-song experience.

### Proposed word-to-song and grammar index

The user proposed persisting independent words with song-ID associations, then finding songs rich in a grammatical feature such as the subjunctive. This remains an option, not an accepted schema or implemented feature.

Inference: unordered word/lemma-to-song links and aggregate grammatical counts generally preserve factual associations rather than lyric expression, making them more defensible than sentence storage. Infopaq distinguishes isolated words from creative combinations. Do not retain ordered tokens, neighboring words or positional mappings that reconstruct lyrics. Independently authored definitions/examples remain necessary.

Processing is a separate question: Dutch Article 15o implements the general text-and-data-mining exception with lawful-access and rights-reservation conditions. Browser access alone does not establish these conditions; provider/database rights and applicable terms also need review. The exception does not itself grant a right to display resulting lyric excerpts.

Sources: [Dutch Article 15o implementation](https://zoek.officielebekendmakingen.nl/stb-2020-558.html), [Directive 2019/790 Article 4](https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=celex%3A32019L0790), and Infopaq above.

Technical proposal: persist song IDs with grammar tags/counts and confidence, plus unordered word associations; refetch lyrics into memory when a lesson is opened and locate a relevant passage then. Contextual analysis is needed to distinguish subjunctive occurrences; lemmas alone cannot do this reliably. This proposal provides discovery, not permission to show a passage.

## Open questions and useful dead ends

- No evidence supports a promise that enforcement would stop at takedown, or a numerical chance of litigation.
- No blanket lyric license from LRCLIB was established. Applicable rights reservations and lawful access for mining remain unverified.
- Dutch residence alone does not resolve all jurisdiction or territorial questions for a worldwide service; cross-border exposure was not exhaustively assessed.
- No public-release clearance, automated excerpt-length safe harbor, or tested implementation results from this note.

## Conclusion and next step

Have a Dutch copyright lawyer assess representative lesson screens, source permissions, the proposed mining/indexing flow and cumulative excerpt coverage. Memory-only retention and limited excerpts are risk-reduction choices, not a liability cap.

## Revisit when

Before public launch, provider/license changes, corpus mining, full-song access, new translations or exercises, or any change to persistence or audience. No periodic refresh is scheduled.
