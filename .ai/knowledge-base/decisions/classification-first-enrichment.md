---
status: accepted
date: 2026-12-01
---

# Classify with sentence context, populate morphology programmatically

## Direction and scope

Accepted user direction on 2026-12-01: **programmatic analysis first, with contextual AI help for unsupported, ambiguous or conflicting cases**, replacing the separate AI grammar-generation pass once its required responsibilities are covered. The user explicitly approved this flow and requested documentation/plan updates and publication. This supersedes the earlier recommendation to ask the first AI call to generate every token's classification. Exact tools, enum fields, batching and semantic acceptance rules remain implementation choices; the agreed routing is no longer awaiting approval.

D15 retains enum-backed contracts regardless of whether the producer is a library, dataset or AI. The [implementation backlog](../../tasks/classification-first-enrichment.md) records the change. No meanings, cognates, slang/regional usage or learning insights are removed. D13 sentence context and D16 nonpersistent sentence translations remain accepted.

## Agreed analysis responsibilities; detailed contract pending

Start with our own dictionary and accepted variant links, then programmatic morphology. These tools can provide lemma, POS and detailed feature alternatives, not just generate conjugations. Map their native tags into our closed schema and preserve supported alternatives. A local contextual analyzer may also resolve occurrence roles if evaluated; a list-producing morphology endpoint does not automatically select a contextual sense.

Provide the existing sentence-analysis AI operation with original sentence/token occurrences, known candidate analyses and explicit unresolved items under D13. Do not request fresh word classification for every well-supported item. Use that operation for literal/natural translations and, where necessary, contextual choice or missing lexical candidates. Avoid adding a mandatory standalone fallback call; exact batching and payload size still need evaluation. A contextual decision must not erase other dictionary analyses.

No match means unsupported by that source, not a typo, invalid word or tool failure. Distinguish that result from a network error, contradictory evidence, a proper name and unresolved meaning. For `saoko`/`saoco`, AI may propose a lexical relationship using sentence context, but it is not automatically a verified global alias. Reconcile available lexical evidence and keep uncertainty explicit. A source miss does not permanently exclude slang or regional vocabulary from our dictionary: accepted independent lexical facts can be recorded with honest source/coverage status. Do not invent missing paradigms or report unsupported grammar as complete.

The follow-up [Apertium probe](../dependencies/apertium.md) returned adjective and verb-participle candidates for `apretado` without AI, but marked both `saoko` and `saoco` unknown. This is evidence for hybrid coverage, not a commitment to Apertium or proof that every other source has the same gaps.

Distinguish two outputs:

1. **Reusable lexical candidates:** a list of plausible canonical entries/analyses for each written form, including supported alternatives beyond the current usage. For `apretado`, capture participle of `apretar` and adjective `apretado` when supported. Request known alternatives, but do not label an AI list exhaustive simply because the response is structurally valid.
2. **Occurrence interpretation:** the analysis used in this sentence, or explicit unresolved alternatives kept internally. D24 excludes a required grammatical-group object from current output. This must not overwrite the dictionary-wide set of possibilities.

Use closed, versioned enum-backed schemas for grammatical labels. Part of speech, verb form, syntactic role, tense/mood and resolution status are distinct dimensions. Illustrative future values: `partOfSpeech=VERB`, `verbForm=PARTICIPLE`, `role=MAIN_VERB`; alternatively `partOfSpeech=ADJECTIVE`. `PARTICIPLE` is not a competing part of speech alongside `VERB`. Labels shown here are illustrative, not changes to existing enum casing/values. Lemmas, written forms and translations remain validated strings, not enums.

Represent each valid feature combination as an analysis object; do not combine unrelated tense/person lists into accidental cross-products. Allow explicit unknown/unresolved/unsupported states rather than forcing a false classification. Zod checks shape, enum membership, IDs and coverage; semantic reconciliation checks returned lemmas/analyses against available lexical evidence. Neither enums nor source agreement guarantee linguistic truth. AI proposals are candidates until accepted by the project's validation policy, without a new routine manual approval gate.

## Accepted processing flow

```mermaid
flowchart TD
    I["Original word + sentence + occurrence"] --> L["Local dictionary and morphology tools"]
    L --> N["Normalize candidates to enum-backed schema"]
    N -->|"supported lexical analyses"| V["Validate reusable dictionary facts"]
    N -->|"missing, ambiguous or conflicting"| A["Contextual AI help<br/>within sentence analysis when needed"]
    A -->|"supported lexical proposals"| V
    A -->|"still uncertain"| U["Explicit unresolved interpretation"]
    V --> M["Populate supported grammar/forms<br/>reuse or complete other enrichments"]
    M --> P["Persist accepted independent dictionary data"]
```

This diagram focuses on dictionary analysis. Literal/natural sentence translation remains a separate required activity result even when every word is recognized by the tools; skipping AI word classification does not skip translation.

Dictionary publication/readiness must account for all required paths; finishing either branch alone does not imply completeness. Unknown or conflicting morphology stays explicit. Do not remove the existing grammar step merely because a token has a POS label: inventory its remaining required fields and map each to the classifier, deterministic tools or an explicitly scoped follow-up before retiring it. No AI fallback is silently assumed to fill missing paradigms. Provider/model selection remains deferred.

D39/D40 clarification (2026-12-02) supersedes D23 whole-song grammar hiding: completed unresolved categories are hidden independently; supported categories and ready word clicks remain available. A word whose information is not ready is non-clickable, without a tentative word explanation. Keep uncertainty internally. D41 narrows word readiness to a supported English dictionary meaning and known POS; optional grammar/enrichment gaps do not disable it, and contextual sense selection is not required for availability. D42 isolates word failures while retaining lesson-wide failure rules and bounded retries. See [accepted display behavior](../database-design.md#accepted-behavior-unresolved-grammar).

This retains D05's programmatic-first preference and canonical reuse while allowing contextual AI to help with gaps before further form population. D03/D06 still require local grammar and all forms supported by the selected source/version on entry creation. Existing entries reuse successful enrichment and forms; known spelling alone does not eliminate contextual analysis where needed.

## Dictionary result for the supplied grammatical illustration

For `he pensado en ti`, retain normal processing of all tokens, including `en` and `ti`. The verbal portion illustrates:

| Persistent concept | Result |
| --- | --- |
| Canonical entries | `haber` and `pensar` |
| Written forms | `he` and `pensado`, linked to those entries |
| Form analyses | Present indicative first-person singular for `he`; participle for `pensado`, plus other independently supported analyses if found |
| Supported paradigms | Populate/reuse accepted forms and grammar for the canonical entries through the selected tools |

`Pensado` is stored as a searchable participle form, not substituted for canonical verb `pensar`. Do not invent adjective or other analyses just to populate an alternatives array. The sentence-specific link between `he` and `pensado`, selected meaning and compound-tense interpretation stay temporary. Independently generated compound paradigm forms may be stored under D03 without preserving this sentence's occurrence structure.

## Translation and persistence boundary

D16 confirms both literal and natural English sentence translations are delivered to the learner and **not durably stored**. Retain them only in permitted process/activity memory for reuse; no server database, durable queue, browser persistent translation cache, logs, backups or dictionary revision payload may retain them. Literal output is a clearly labeled structural aid, not a claim of idiomatic English. Natural translation reflects the supplied context.

The prior owner-selected browser cache exception for source excerpts remains unchanged; it does not itself authorize persistent sentence-translation caching. Sentence input and contextual outputs remain governed by D13 and the [retention decision](lyric-retention.md). Persist independent dictionary translations/senses, grammar and accepted relations, not sentence translations or reconstructed source occurrences.

## Evidence and implementation status

Source inspected 2026-12-01: the [pipeline](../../../lib/pipelines/ContentProcessingPipeline.ts) still has separate translation, insights, senses, cognates, slang and grammar AI stages. [Senses enrichment](../../../lib/pipelines/steps/SensesEnrichmentStep.ts) sends word batches rather than the new occurrence/sentence contract. [Existing POS types](../../../lib/types/partsOfSpeech.ts) already use an enum; that alone does not provide contextual selection or exhaustive lexical analyses. The [grammar response factory](../../../lib/factories/GrammaticalEnrichmentSchemaFactory.ts) includes grammatical details beyond POS that must be accounted for during replacement.

Documentation only: no prompts, provider/model settings, runtime stages, schemas, dependencies or data were changed; no AI call or end-to-end evaluation was run. Cost/latency savings are a hypothesis: tool deployment/lookup and contextual fallback may offset some savings from removing the later call. Evaluate coverage, quality and request/token costs before claiming improvement.

Scope clarification D24 (2026-12-02): display whole-sentence literal/natural translations without a separate grammatical-group payload or explanation. The earlier auxiliary/participle grouping proposal is deferred; future song grammar counts may need internal compound recognition, whose representation remains unselected. This does not remove previously agreed word enrichments or learning insights.

## Concrete contract follow-up — 2026-12-02

The [completed schema draft](../concrete-data-schema.md) defines POS/feature states, lexical candidates, occurrence coverage, source-free dictionary writes and frontend projections, with a responsibility map for the existing grammar pass. Earlier statements about absent proposed schemas describe the initial inspection; the isolated design files now exist but runtime prompts/calls and stages are unchanged. Provider encoding, lexical reconciliation and detector accuracy are not established by schema validation.
