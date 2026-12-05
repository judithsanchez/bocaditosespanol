---
status: complete
created: 2026-12-01
last_checked: 2026-12-01
---

# Dutch legal exposure: public lyric-based teaching

Product-scope update 2026-12-02: [D38](../knowledge-base/product-intent.md) now allows different excerpt lessons to cumulatively cover a song. Older cumulative-coverage restrictions below describe the previous design. Research evidence and `last_checked` are unchanged; this update is not a reassessment of permissions or legal conclusions.

## Purpose and scope

Assess a Netherlands-based operator offering free Spanish lessons to anyone on a public website, using YouTube embeds and LRCLIB lyrics. The latest selected design caches lesson excerpts in browser localStorage and persists independent vocabulary linked to song IDs; full lyric payloads remain transient. This is sourced preliminary research, not legal clearance or a prediction of enforcement. No lawyer reviewed the proposed screens.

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

Accepted direction, updated 2026-12-01: selected excerpts rather than full-song access, with excerpt caching in browser localStorage and independent words linked to song IDs. This supersedes memory-only handling for excerpts. Browser-local storage is still persistent copying; its legal basis and provider permission remain unresolved. Its legal effectiveness is unverified. Prefer a genuinely limited excerpt needed for a particular language explanation, original teaching content and independently written practice examples. Avoid treating successive fragments that expose a whole song as equivalent to limited quotation. Attribution is a condition, not permission by itself.

The exact excerpt policy, cumulative coverage across lessons, translation/manipulation rights and source permissions require review before public release. Explicitly licensed content is a clearer route for the full-song experience.

### Proposed word-to-song and grammar index

The user proposed persisting independent words with song-ID associations, then finding songs rich in a grammatical feature such as the subjunctive. Unordered word-to-song associations are now an accepted direction. Aggregate grammar indexing remains an option; neither has an implemented schema.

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

Have a Dutch copyright lawyer assess representative lesson screens, source permissions, the proposed mining/indexing flow and cumulative excerpt coverage. Limited excerpts and browser-local caching are the chosen design, not a liability cap or verified legal exemption.

## Revisit when

Before public launch, provider/license changes, corpus mining, full-song access, new translations or exercises, or any change to persistence or audience. No periodic refresh is scheduled.

## Licensed-provider investigation — 2026-12-01

- [LRCLIB](https://lrclib.net/docs) describes a free/open database. No paid rights-clearing subscription or blanket sublicense for underlying lyrics was established from the reviewed materials. API access and donations must not be treated as lyric permission.
- [LyricFind Lyric Display](https://www.lyricfind.com/products/lyric-display) offers a licensed lyric-display product; its [FAQ](https://www.lyricfind.com/faq) describes publisher licensing relationships. Specific repertoire, territories and educational use require confirmation.
- [Musixmatch's official API workspace](https://www.postman.com/musixmatch-dev/musixmatch-apis/overview) offers access to a licensed lyric catalogue. Its [official SDK documentation](https://github.com/musixmatch/musixmatch-sdk) directs developers to API terms. Consumer/artist subscriptions should not be assumed to license a third-party educational app.

No current public price or contract covering Bocaditos was verified. Request a written quote covering public educational excerpt display, clickable words/exercises, grammatical analysis and retained word/song associations, YouTube synchronization, translations if offered, localStorage cache limits and removal obligations, permitted territories and repertoire. Ask whether the fee includes underlying lyric rights or requires separate publisher agreements. Neither provider was contacted or purchased.

### Pricing and onboarding follow-up — 2026-12-01

Musixmatch's [verified developer profile](https://www.postman.com/musixmatch-dev) directs users to choose a plan, obtain an API key and use its documentation/Postman collections. This suggests the easier initial developer setup compared with LyricFind's sales-contact route; it does not establish approval for Bocaditos.

The linked [official pricing page](https://www.musixmatch.com/pro/api/pricing) could not be retrieved. [Softwr's pricing listing](https://www.softwr.com/pricing/musixmatch) reports USD 49/month Basic, 199 Grow and 499 Scale; its [overview](https://www.softwr.com/software/musixmatch) reports Enterprise from USD 2,000/month. These are unverified third-party budget indications, not current vendor quotes or confirmation that rights/required features are included. Other directories conflict; do not treat their request quotas as verified.

A [third-party comparison](https://cors.dev/guides/free-lyrics-api) reports caching only on Enterprise. Treat this as a question to verify with the provider, not an established contractual restriction. Browser caching and educational manipulation may change the required agreement and cost.

LyricFind's [official display page](https://www.lyricfind.com/products/lyric-display) offers static, line-synced and word-synced lyrics and asks prospects to contact it. No defensible numeric price was established. Request a quote rather than infer cost from artist-distribution subscriptions.

Unverified downstream rights do not prove LRCLIB itself is illegal; this investigation establishes neither blanket legality nor blanket illegality. The actionable gap is that permission for Bocaditos's proposed reuse has not been established.

### LRCLIB deeper investigation: explicit API terms — 2026-12-01

Decisive primary evidence: [LRCLIB API Terms of Use](https://lrclib.net/developers/terms), version 2026-09-30. The SPA page's publicly served [terms asset](https://lrclib.net/assets/TermsView-5eefd46a.js) was read directly because the HTML shell does not expose the rendered terms. No account registration or private authorization document was accessed.

Clause 1 permits registered developers to integrate the API, including commercial applications, free of charge; anonymous access remains. Clause 3 explicitly limits that permission to API use and places responsibility for any required lyric rights for use, display, distribution or processing on the developer. Clause 2 recommends caching where appropriate for responsible API usage; that is not a copyright sublicense. Clause 5 disclaims relevant warranties. Therefore the service's API terms do not supply lyric-rights clearance for Bocaditos, including excerpts or localStorage. This supersedes the earlier weaker finding that no public terms or permission could be established. It does not prove every LRCLIB record or the service itself is unlawful.

Supporting checks: [MIT LICENSE](https://github.com/tranxuanthang/lrclib/blob/main/LICENSE) concerns software/documentation; [issue 111](https://github.com/tranxuanthang/lrclib/issues/111) and [issue 134](https://github.com/tranxuanthang/lrclib/issues/134) contain no maintainer licensing answer in the inspected discussions. [Legal documentation PR 74](https://github.com/tranxuanthang/lrclib/pull/74) is open/unmerged, verified through the public GitHub API; its proposed policies are not adopted terms. Community predictions of lawsuits are not evidence of enforcement probability.

The live [API docs](https://lrclib.net/docs.md) now describe optional application registration and API authorization documents. These must not be treated as lyric licenses. Actual individual document wording was not inspected. The docs describe higher registered limits while terms clause 5 says registration does not grant higher limits; this inconsistency remains unresolved and should be checked separately before integration. Earlier technical rate-limit notes may now be stale.

Conclusion: API integration permission is explicit; underlying lyric permission is not provided by that grant. A separate applicable legal exception or rights-holder/provider license remains necessary where the proposed use requires permission. No paid lyric-rights-clearing product was found. No maintainer or rights holder was contacted.

## User disposition — 2026-12-01

After reviewing the findings, the user chose LRCLIB for the personal, for-fun project and accepted the unresolved legal risk. Musixmatch remains a future lead only. The [decision](../knowledge-base/decisions/lyric-retention.md) records the accepted excerpt/localStorage and word-to-song direction; research findings remain unchanged. No paid service was selected or purchased.

The user supplied a Musixmatch Basic pricing screenshot showing USD 49/month, 5,000 total calls/day, 500 lyric calls/day, static lyrics included, and time-synced lyrics and lyric caching excluded. This corroborates the Basic price and those displayed features; it does not verify other tiers, underlying contract permissions or suitability for Bocaditos. The earlier third-party category-price comparison is not a useful comparison of equivalent lyric-licensing products.

## Final scope clarification — 2026-12-01

The project owner, not learners, chooses displayed excerpts and separately chooses which excerpts may be cached in localStorage. Full fetched lyrics remain transient. No learner progress saving or save-interesting-words feature is in scope; earlier references to those features are superseded by the [canonical decision](../knowledge-base/decisions/lyric-retention.md). Independent words with unordered song-ID associations remain project data. Cache retention/size and the index schema remain undecided. Do not expose an entire song through successive excerpts. LRCLIB remains selected with the researched uncertainty accepted; Musixmatch is a deferred lead.
