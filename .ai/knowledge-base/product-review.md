# Core product review

## Answer reconciliation — 2026-12-02

Answers below are preserved. Current decisions are in [core product intent](product-intent.md).

- Q1–2: excerpt-only lessons; length deferred. Follow-up D38 permits different relevant excerpts across lessons, even if cumulative exposure could cover the song.
- Q3–4: follow-up D39 keeps supported grammar categories; D40 disables only word clicks whose information is not ready. This replaces whole-profile hiding and tentative word explanations.
- Q5–6: level/activity should influence content; exact mappings, word details and presentation remain open.
- Q7: individual words shown separately; no combined construction interaction required.
- Q8–11: UI, ranking, level mapping and catalogue-classification workflow deferred. They are not blockers for this documentation update.
- Cache and expression wording corrected in the related notes. The [draft-contract alignment](../tasks/backend-contract-alignment.md) is complete; runtime integration remains future work.

## Backend follow-up — 2026-12-02

D41–D44 in [core product intent](product-intent.md) settle the subsequent backend questions: supported English dictionary meaning + known part of speech is enough for a word; detailed grammar and contextual sense selection are optional for readiness; word failures are isolated; catalogue grammar/dictionary preparation precedes discovery; filters select songs, then lyrics are examined to choose lesson excerpts on demand. UI remains deferred.

## Original review and owner answers

Reviewed 2026-12-02 against the owner's latest description and repository documentation. Questions below do not change accepted decisions. Current-code gaps, provider choices and database mechanics are excluded; historical notes are not treated as future requirements.

**Target:** song catalogue → YouTube activity with sentence-level natural English and literal translations → clickable-word grammar view, adapted to a selected learner level; separate grammar-topic song discovery.

## Conflicts and product tensions

1. **Full lyrics or excerpts?** Your description sounds like full-song lyrics; the accepted policy permits only owner-selected excerpts and forbids revealing the whole song through successive fragments. Which experience is intended? [Retention decision](decisions/lyric-retention.md#desired-outcome-and-data-boundary)
You are right, it is going to be excerpts (still dont know how long) untill I decide to pay for a service

2. **Recommendations may lead to unavailable examples.** Grammar counts cover the full song, but displayed excerpts need not contain the advertised topic. Must every recommended song include a visible teaching example of the selected topic? [Full-song analysis](database-design.md#minimal-song-reference-and-future-grammar-discovery) · [Excerpt restriction](decisions/lyric-retention.md#decision-and-rationale)
But I can decide on every run what excerpts to show, right? so sometimes i can show the ones with subjuntive, other times i can show the ones with present perfect!

3. **One unresolved topic can hide all grammar.** The design requires all 69 topics to be resolved before publishing a grammar profile. Is losing every supported topic acceptable for discovery? Does hiding “song grammar” also hide reliable grammar in word cards? [Tracking rules](song-grammar-topics.md#counting-and-interpretation) · [D23](database-design.md#accepted-behavior-unresolved-grammar)
I am not sure of this, like i do not understand

4. **Uncertainty has different display rules.** Word guidance allows a likely interpretation with an uncertainty notice; D23 hides uncertain grammar without a notice. When an ambiguous word is clicked, should the learner see a tentative meaning, supported meanings only, or no explanation? Distinguish meaning uncertainty from grammar uncertainty. [Word guidance](dictionary-evolution.md#unfamiliar-and-uncertain-words) · [D23](database-design.md#accepted-behavior-unresolved-grammar)
I think when someting is not like ready to be shown (I guess this means the gramamr analysis is complete and nothing has been flagged) then we jsut dont let the student click on that word and that is it

## Missing product decisions

5. **What does the selected level change?** The docs explicitly say mixed-level support does not establish level selection. Choose the level scale and specify whether it changes explanations, visible grammar, vocabulary details, or song recommendations. Can learners reveal more detail and change level during a lesson? Should the choice survive a return visit? [Audience](learning-insights.md#audience-and-purpose)
for example beginners can have excerpts helping them with past imperfect, advance can show the same song but highlight the subjuntives. I am still not sure but I think that will be very useful

6. **What appears first on a word click?** All dictionary meanings must remain accessible, but the default presentation is undefined. Show the meaning/grammar used here first, with other uses expandable, or show everything together? This matters for ambiguous forms such as `fui`. [Meaning scope](data-model.md#confirmed-product-intent) · [Context distinction](decisions/contextual-word-processing.md#temporary-input-and-result-boundary)
I think a tooltip or a modal with the word infor. what word info? I think dependeing on the level and the activity

7. **Can word explanations teach multiword grammar?** D24 excludes separate construction explanations; optional sentence insights remain available. For `he pensado`, should clicking either word explain the compound tense, or only that word's morphology? A recommended construction is not currently guaranteed an explanation. [D24 boundary](database-design.md#proposed-refinement-lexical-alternatives-and-grammatical-groups)

I think it should show each separated

8. **How do the two modes behave?** Are translation and word exploration two views of the same selected passage? Are natural and literal translations both visible immediately, or revealed separately? Should switching modes preserve the current passage and playback position? The translation meanings are settled; their interaction is not. [Translation guidance](learning-insights.md#translation-guidance)
I am not sure yet, but anything that is UI related for now is not decideds

9. **What must follow the video?** Highlight the current sentence, lyric line, or word? Coherent learning sentences may span several timed lines. If text exists but reliable timing does not, is an unsynchronized lesson acceptable or should that song be unavailable? [Learning units](learning-insights.md#meaningful-learning-units) · [Synchronization proposal](../research/youtube-synchronized-lyrics.md#proposed-synchronization-design)
still nothing on the ui

10. **What makes a song useful for a topic and level?** Counts and density are defined; teaching suitability is not. Is one clear example enough, and how are matches ordered? Which of the accepted topics should each learner level see? The shortlist draws on B1–C2 material, while beginners are also in scope. [Counts](song-schema.md#grammar-aggregates) · [Curriculum scope](../research/spanish-grammar-topic-shortlist.md#primary-evidence)
I think this is good. we need first to have somethign very nicely organized and then we will see

11. **When does a song enter grammar discovery?** The interaction flow analyzes a song when opened. Must catalogue songs be classified before learners browse by topic? Where do unanalysed or unresolved songs appear? [Preparation flow](../../docs/design/database/interactions.md#seq-03--analyze-a-full-song-and-deliver-an-activity)
I still dont have the ui

## Documentation cleanup; no new decision needed

- **Cache wording:** [Storage](storage.md#retention-and-reuse-boundary) still calls browser lyric caching deferred; the [accepted exception](decisions/lyric-retention.md#decision-and-rationale) permits selected source excerpts. Clarify that a cached excerpt alone cannot restore a prepared lesson: translations remain session-only under D16.
- **Expression scope:** [Initial featured-vocabulary categories](dictionary-evolution.md#interesting-vocabulary-linked-to-songs) include expressions, while [D10](dictionary-evolution.md#expressions-linked-to-individual-words) defers expression detection/storage. Mark expression links as future scope; temporary sentence insights may still explain idioms.
