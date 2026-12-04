---
status: complete
created: 2026-12-01
last_checked: 2026-12-04
---

# Spanish form generation and reverse analysis

## Scope and conclusion

Initial assessment for the [grammar-tool investigation](../tasks/grammar-tool-investigation.md) and [database design workshop](../tasks/database-model-design.md), expanded from the earlier documentation-only comparison. Seven separate dependency notes now record sources, access, capabilities, licensing uncertainty and actual checks. At the initial assessment no candidate was integrated. On 2026-12-04, Apertium APy and pinned UniMorph were integrated into the development inspector; neither is certified as a complete production source. See [runtime evidence](../../lib/linguistics/README.md) and [task](../tasks/non-ai-morphology-integration.md).

The user's accepted direction is programmatic canonicalization before reusable dictionary AI: `hablemos` → `hablar`. Accepted storage direction: keep entries and normalized form/grammar mappings locally; use tools for missing coverage and versioned refresh rather than an external request on every read. The subsequent accepted D03/D06 decision requires local grammar and all supported forms when adding an entry; tool choice and detailed schema remain open. All morphology checks used zero generative-AI calls, no credentials and no private text. Downloaded data/package probes were isolated outside the checkout; no production dependency was installed.

A generator maps lemma/features to forms. An analyzer maps forms to candidate lemmas/features. A reverse index can turn known generated/imported forms into lookups; it cannot recognize every unseen lemma. Contextual taggers predict an interpretation rather than enumerate dictionary-wide alternatives. These capabilities should remain separate in our future contract.

## Per-tool investigations

Checked 2026-12-01. Each linked note contains primary sources and reproducible input/output summaries.

| Candidate | Access and role | Evidence and recommendation |
| --- | --- | --- |
| [UniMorph](../knowledge-base/dependencies/unimorph.md) | Public download; no key; local bidirectional form index | Streamed Spanish data: 1,196,245 rows, verb/noun/adjective coverage. Good initial backfill candidate; sampled regional gaps. |
| [Apertium/APy](../knowledge-base/dependencies/apertium.md) | Local engine or anonymous beta API; analysis and generation | Three live requests recognized ambiguity and clitics; missed `hablás` and `tenés`. Broad analyzer candidate; local deployment untested. |
| [conjugator](../knowledge-base/dependencies/conjugator.md) | Local TypeScript verb generation; no key | Version 2.1.0 executed offline; useful for known infinitives. Unknown verbs generate plausible strings; irregular regional behavior needs investigation. |
| [Kaikki/Wiktionary](../knowledge-base/dependencies/kaikki.md) | Public JSONL downloads; no key | One `hablar` entry inspected with 303 form records. Broader data candidate; dump filtering, source terms and accuracy need further evaluation. |
| [FreeLing](../knowledge-base/dependencies/freeling.md) | Local native analysis; no provider tokens/key | Documentation only. Broad alternative, heavier integration. |
| [spaCy](../knowledge-base/dependencies/spacy.md) | Local Python trained pipelines; no provider tokens/key | Documentation only. Contextual annotation candidate, not a complete conjugation dictionary. |
| [Verbix](../knowledge-base/dependencies/verbix.md) | Hosted finder/conjugator requires key | Documentation only. Outside preferred no-key shortlist; quota and durable reuse not established. |

No public service numerical rate/uptime guarantee was verified for these morphology endpoints. Local tools have no provider token fee, but hosting, CPU, memory, downloads and maintenance still cost resources. Code and data licenses differ: see each note before adopting/importing a source. This is technical due diligence, not a settled legal conclusion about redistribution.

## Executed evidence and its limits

Follow-up on 2026-12-01: a fourth anonymous Apertium request returned both adjective/participle analyses for `apretado`, `he` → `haber`, and `pensado` → `pensar`. It marked `saoko`, `saoco`, `apretao`, `apretadito` and `apretaito` unknown. See the [individual probe record](../knowledge-base/dependencies/apertium.md#follow-up-classification-and-missing-vocabulary). This supports programmatic classification before contextual AI fallback, not guaranteed complete Spanish coverage. Only standalone inputs were sent; no contextual group parser was evaluated.

| Input/check | Observed result |
| --- | --- |
| `hablemos` | Apertium and UniMorph map to `hablar` with subjunctive/imperative alternatives; conjugator generates it; Kaikki lists matching forms. |
| `fui` | Apertium and UniMorph preserve both `ser` and `ir`; reverse indexing the two generated paradigms also retains both. |
| `hablamos` | Present/preterite alternatives preserved by the inspected sources. |
| `casas`, `rápidas` | Apertium and UniMorph recognize noun/verb ambiguity for `casas`, adjective agreement for `rápidas`. |
| `dámelo`, `rápidamente` | Apertium recognizes clitic structure/adverb lemma; neither string found in the scanned UniMorph file. |
| `hablás`, `tenés` | Apertium recognized neither. UniMorph contained only `hablás`. conjugator regional options produced `hablás`, but `tener` produced `tienes` in the tested configuration. Kaikki `hablar` contains tagged voseo. |
| Invented input | Apertium/UniMorph had no match for `xyzqz`; conjugator generated `xyzqzo` from invented `xyzqzar`. Generation is not lexical validation. |

UniMorph's full file was structurally scanned, but only selected forms inspected. Its checksum is recorded in the individual note. conjugator was registry-integrity verified, then executed under Node 20.19.0 with network denied. A four-lemma generation sample yielded 382 distinct strings, including decorated imperatives and multiword forms; this is not a coverage count of unique Spanish words. Kaikki inspection covered one entry only. No full native Apertium/FreeLing installation or spaCy model evaluation was performed. Public Apertium version was unpinned. None of these checks is a representative accuracy, throughput or cost benchmark.

## Inflection versus derivation

Recommended model distinction:

- `hablar` → `hablemos`: conjugated form pointing to the verb entry, with candidate grammatical analyses. Context matters; the surface form can have subjunctive or exhortative uses.
- `casa` → `casas`: number inflection pointing to the same entry.
- `rápido` → `rápida`, `rápidos`, `rápidas`: agreement forms pointing to the adjective entry.
- `rápido` → `rápidamente`: derivation connecting two lexical entries; retain separate translations and part of speech.

[RAE/ASALE adverb definition](https://www.rae.es/gtg/adverbio) describes adverbs as invariable and notes that many -mente forms derive from adjectives; it also notes diminutive formations. Do not design verb-like gender/number paradigms for adverbs. [RAE/ASALE derivation discussion](https://www.rae.es/gram%C3%A1tica/morfolog%C3%ADa/la-derivaci%C3%B3n-adverbial-propiedades-morfol%C3%B3gicas-de-los-adverbios-en-mente) supports treating -mente formation as derivation. Not every adjective mechanically yields an accepted adverb. Lexicalized forms and pronominal verbs may need distinct entries/analyses, not unconditional merging by spelling.

## Proposed data boundary

Persist canonical lexical entries and their accepted senses. Form lookup holds lightweight surface-form → entry-ID + coherent grammatical features + source/version mappings, in our own database under accepted D03/D06, populated by the tool selected later. Storing form mappings does not duplicate dictionary meanings. The exact schema remains undecided.

Allow multiple analyses per spelling (`fui` → `ser` or `ir`; `hablamos` → present or preterite). Preserve accents and expose uncertainty; do not silently select a lemma from spelling alone. Native tool tags need an explicit mapping to our Zod contract. Keep generated morphology separate from accepted semantic enrichment. Form generation can run without generative AI; meanings, usage and contextual ambiguity remain different responsibilities.

Candidate integration flow: validated lemma → generator → validated form mappings; observed form → analyzer/index → candidate analyses → existing dictionary meanings → activity-specific interpretation. No sentence or ordered lyric occurrence records are persisted by this index. Full phrases, clitics and compound tenses need separate segmentation rules, not indiscriminate storage as single-word forms.

## Recommendation and remaining questions

Start a future implementation evaluation with **UniMorph as a local index candidate** and **Apertium as an analyzer candidate**, with Kaikki as a possible supplementary source. Do not combine conflicting outputs by blindly taking their union: normalize feature vocabularies, preserve provenance, distinguish candidate/accepted states and review conflicts. conjugator can supplement known verbs after its observed regional issue is understood. No multi-provider production architecture has been selected.

Canonical entry identity, derived/pronominal forms, compound-form representation, correction/refresh semantics, data-license obligations and context resolution remain open. Full supported form population and local persistence are now accepted; see D03/D06. Unsupported forms must not disappear or become fabricated dictionary entries. Persisting a source version allows later corrections without re-enriching every meaning with AI. A successful response alone does not establish complete grammar.

Next design discussion: settle D04 lexical identity and compound-form representation, then evaluate a broader explicit Spanish dialect/ambiguity set when selecting the tool before drafting Prisma and Zod contracts. Keep current prompts/provider calls unchanged during this workshop. Revisit findings when selecting versions, importing a snapshot or starting implementation; no scheduled refresh was created.

Related planned implementation: [classification-first enrichment](../tasks/classification-first-enrichment.md) uses these findings; its recorded scope does not imply tool selection or implemented behavior.

## Integration and coverage follow-up — 2026-12-04

Actual selected-song coverage and reproducible setup are in the runtime guide linked above. The pinned UniMorph file has 21 empty-form rows despite passing the earlier three-column structural check; integrity and semantic row validity are distinct checks. Those rows are excluded and counted. Apertium can strip source marks, so altered-surface responses are rejected and marked forms routed separately.

`ven` illustrates incomplete positive results: APy supplies both `ver` indicative present third plural and `venir` imperative second singular. The pinned UniMorph file supplies only the `ver` row and contains no lemma rows for `venir` or `venirse`. Our mapper retains every tag on these returned readings; missing voice/regularity are unknown rather than invented. This is a snapshot coverage observation, not a claim about all UniMorph versions. RAE/ASALE confirms `ven` as the tú imperative of `venir`; context selection is not performed by these standalone lookups.

Sources rechecked: [APy](https://wiki.apertium.org/wiki/Apertium-apy), [Apertium symbols](https://wiki.apertium.org/wiki/List_of_symbols), [UniMorph Spanish](https://github.com/unimorph/spa), [RAE/ASALE venir](https://temporalweb.asale.org/dpd/venir), [imperative and tense](https://temporalweb.asale.org/gtg/modo-imperativo). Local checksum and exact-form/lemma scans are executed evidence; no accuracy benchmark or exhaustive-feature guarantee follows.

Implementation follow-up (2026-12-04): [morphology contract boundaries](../tasks/morphology-contract-boundaries.md) validates tool/report data and projects only source-free lexical candidates. This is implementation evidence, not a new verification of upstream linguistic accuracy.
