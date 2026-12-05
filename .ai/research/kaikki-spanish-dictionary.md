---
status: complete
created: 2026-12-04
last_checked: 2026-12-04
---

# Kaikki as a Spanish dictionary source

## Scope and verdict

**Promising local dictionary source; not a drop-in translation API or an adopted integration.** Evaluate Spanish entries from English Wiktionary for English meanings, POS and supplementary morphology. No API key or generative-AI tokens are needed for download/local lookup; storage and import work remain costs.

This investigation checks access, actual sample records, contract fit and reuse conditions. No importer, dependencies, application data, AI calls or full-dump download were added. Endpoint probes used isolated public words, not lyrics. Completion means research completed to this scope, not production readiness.

Related: [dependency summary](../knowledge-base/dependencies/kaikki.md), [morphology comparison](spanish-morphology-tools.md), [dictionary design](../knowledge-base/concrete-data-schema.md), [accepted classification direction](../knowledge-base/decisions/classification-first-enrichment.md). Original scoped research was standalone; the later [inspector trial](../tasks/kaikki-dictionary-trial.md) evaluates postprocessed word files without adopting the source.

## Source and download choice

Sources checked 2026-12-04:

| Source | Observed/documented | Implication |
| --- | --- | --- |
| [Kaikki overview](https://kaikki.org/) | English-edition extractions have English glosses; Spanish-edition extractions have Spanish glosses. | Select the **English edition**, then filter `lang_code === "es"`. Edition and word language are separate. |
| [Spanish page](https://kaikki.org/dictionary/Spanish/index.html) | Advertises 775,464 distinct word forms and a 1.0 GB postprocessed download. The download is explicitly deprecated. | Counts include inflections; they are not counts of useful base words or verified meanings. Do not build around this disappearing download. |
| [Raw downloads](https://kaikki.org/dictionary/rawdata.html) | English-edition data: 24.8 GB JSONL / 2.9 GB gzip, covering many languages. Page identifies dump 2026-10-01 and extraction 2026-10-30. | Stream and filter; do not load the entire file into memory. Sizes are published estimates, not measured download sizes. |
| [Same raw-download page](https://kaikki.org/dictionary/rawdata.html) | Also lists Spanish-edition data: 1.1 GB / 98.4 MB compressed. | This is not the smaller equivalent of English definitions for Spanish words. |

The raw page describes frequent updates, but its displayed snapshot is older than the research date. Record actual dump/extraction versions; do not infer freshness from the update policy. No numerical rate limit or availability guarantee was verified.

The website's sample records are **postprocessed** and may merge other sources. Their structure/quality cannot be assumed identical to the raw dump. The [deprecation notice](https://github.com/tatuylonen/wiktextract/issues/1178) is linked by the publisher. Raw-dump parity remains untested.

## Executed sample checks

Anonymous HTTPS GETs, Python standard library, at most two concurrent requests, no response bodies retained on disk. Twelve of thirteen requested JSONL word paths returned HTTP 200 and parsed; `saoco` returned 404. Its HTML path also returned 404. This is a deliberately chosen sample, **not a coverage or accuracy benchmark**; a missing path does not prove absence from current Wiktionary or every dump.

| Word / exact JSONL source | Observed result | Import consequence |
| --- | --- | --- |
| [diente](https://kaikki.org/dictionary/Spanish/meaning/d/di/diente.jsonl) | Noun with three senses, including tooth and garlic clove; separate verb reading from `dentar`. | Preserve POS alternatives; do not select the first record as the contextual answer. |
| [oro](https://kaikki.org/dictionary/Spanish/meaning/o/or/oro.jsonl) | Noun, adjective and verb records; noun includes gold; verb points to `orar`. | Same spelling can represent distinct entries. |
| [oscuros](https://kaikki.org/dictionary/Spanish/meaning/o/os/oscuros.jsonl) / [oscuro](https://kaikki.org/dictionary/Spanish/meaning/o/os/oscuro.jsonl) | First is masculine plural of the second; base adjective has five senses. | Follow the form relation before seeking lexical meanings. |
| [acá](https://kaikki.org/dictionary/Spanish/meaning/a/ac/ac%C3%A1.jsonl) | Adverb plus an adjective reading marked Mexico; usage tags vary by sense. | Keep accents and scope regional claims to the specific reading. |
| [lo](https://kaikki.org/dictionary/Spanish/meaning/l/lo/lo.jsonl) | Pronoun and article. One `form_of.word` is the combined string `él and usted`, with additional explanatory text. | A structured field can still contain a non-atomic reference; do not create that string as a lemma. |
| [esquina](https://kaikki.org/dictionary/Spanish/meaning/e/es/esquina.jsonl) | Two noun senses share the English gloss corner; verb forms also occur. | Equal English wording does not establish identical senses. |
| [pa](https://kaikki.org/dictionary/Spanish/meaning/p/pa/pa.jsonl) / [pa'](https://kaikki.org/dictionary/Spanish/meaning/p/pa/pa%27.jsonl) | `pa` can refer to father or link to `pa'`; the apostrophe form links to `para` and has colloquial/apocope tags. | Do not remove apostrophes and merge all meanings. Resolve supported alias chains with cycle protection. |
| [tumbao](https://kaikki.org/dictionary/Spanish/meaning/t/tu/tumbao.jsonl) | Noun with a same-spelling English gloss and English-entry link. | A match does not establish the intended song meaning or a useful learner equivalent. |
| [saoco](https://kaikki.org/dictionary/Spanish/meaning/s/sa/saoco.jsonl) | 404. | Record lookup failure; do not reject regional vocabulary or invent an alias. |
| [hablar](https://kaikki.org/dictionary/Spanish/meaning/h/ha/hablar.jsonl) | Three senses and 303 form records; glosses mix equivalents and explanations. | Form-record count is not a count of distinct single-token conjugations. |
| [fui](https://kaikki.org/dictionary/Spanish/meaning/f/fu/fui.jsonl) | Two form-of senses, linking to `ir` and `ser`. | Preserve both analyses; dictionary lookup does not resolve context. |

All 12 successful responses lacked an entry-level `translations` array. English meaning information was in `senses[].glosses`; no claim is made about translation-field coverage across the dataset. Sample receipt: `hablar` 52,111 bytes, SHA-256 `de26caad26818dea4a4732d661716fe070f5b35291ee4af10871b696a673461a`; `oscuros` 519 bytes, SHA-256 `0b35e085b4402f95f1fc8000bf20459dff5305db88f1df23c3982dd998cfee1c`.

## Contract fit: proposed adapter rules

[Wiktextract documentation](https://github.com/tatuylonen/wiktextract) describes optional senses, forms, translations, qualifiers and links. Tags are extensible; sense IDs are collected source identifiers, not a promised stable application identity. The extractor's MIT software licence does not license the dictionary content.

The current [sense contract](../../lib/contracts/dictionary/README.md) requires `englishTranslations`; the [design](../knowledge-base/concrete-data-schema.md) explicitly excludes definitions/examples. My earlier conversational recommendation was too broad: **an English gloss is not automatically an acceptable English translation equivalent**. Successful Zod validation cannot prove that distinction.

| Source evidence | Proposed handling; not implemented |
| --- | --- |
| Spanish word + POS | Map through explicit enums; unknown POS remains unsupported. Separate lemma entries from inflected-form records. |
| Short equivalent such as tooth or gold | Candidate for a supported translation after semantic acceptance; do not treat every short string as safe. |
| Explanatory gloss, usage instruction or form description | Do not copy into `englishTranslations`. Leave unresolved or route through existing bounded enrichment. |
| Gloss punctuation / internal links | Do not split all commas/semicolons or use every linked word as a translation: links can describe domains and explanatory concepts. |
| `form_of`, `alt_of`, `forms` | Verify targets, preserve competing readings, reject malformed references, avoid cycles. Keep multiword forms out of a single-token morphology index. |
| Regional/register tags | Preserve source evidence and scope; absence means unknown, not general usage or non-slang. |
| Multiple source senses | Preserve distinctions; source ordering or equal gloss text is insufficient for merging. Assign our own identities and reconcile updates explicitly. |
| Sources and versions | Attach provenance to each accepted claim. Source presence alone must not mark all enrichment stages or morphology COMPLETE. |

Optional pronunciation/audio, examples, quotations and etymologies are outside the first import. They are not needed for the current minimum. Word-level dictionary lookup also does not supply natural/literal sentence translation, learner-level explanations or song-context interpretation.

## Licensing and provenance

[Wikimedia terms §7](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use#7._Licensing_of_Content) permit compliant reuse, including commercial use, and explain attribution through source-page links. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) requires credit, a licence notice and indication of changes; shared adaptations carry ShareAlike obligations. External quotations/media can have separate conditions. Do not infer either that all application code must be open-source or that all derived dictionary data is exempt; the distribution design still needs assessment.

Proposal: keep a source manifest containing dump URL/date, extraction version, checksum, adapter version, licence, source-page attribution mapping and transformation notes. Current `sourceEvidenceSchema` has source/version/time/key fields but no explicit licence or URL fields; it is not by itself a complete attribution mechanism. Decide where that manifest belongs before distribution. This research does not change the schema or grant legal clearance.

## Recommended evaluation path

1. Use the maintained raw English-edition download route; pin a snapshot and stream only Spanish records into a separate local index. Keep bulk data out of Git.
2. Compare raw records against the sample cases above before defining the adapter. Record missing fields, invalid references, unknown tags and accepted/rejected mappings.
3. Keep the source index separate from accepted product dictionary entries. Populate the latter only with supported facts compatible with the contract; preserve owner corrections on refresh.
4. Lookup locally by exact normalized form/POS candidates, preserving accents and source marks. Fetch meanings for supported base forms; expose unresolved alternatives.
5. Benchmark a broader common-word, function-word, regional, contraction and ambiguous-form set. Measure valid English-equivalent yield, false acceptance, lookup cost and actual AI-call reduction. No savings percentage is established here.

The optional [WiktAPI](https://wiktapi.dev/quickstart) documents keyless structured lookup and [self-hosting](https://wiktapi.dev/guides/self-hosting). Earlier live probes in this conversation for `diente`, `oro`, `oscuros` returned HTTP 403; cause unknown, no bypass attempted. It is not a verified hosted dependency. A local Kaikki index avoids making hosted availability part of each song run.

## Remaining decisions / revisit

- Define the conservative acceptance rule for equivalents versus definitions; keep the existing no-definitions contract unless the owner changes it.
- Verify a complete raw snapshot, exact licence/provenance, raw/postprocessed differences and safe refresh reconciliation.
- Measure disk/import/lookup costs; these were not benchmarked. Do not equate the public form count with learner-ready coverage.
- Decide attribution storage and distribution handling before publishing derived data.

Revisit when implementing the importer, selecting a new snapshot, changing the meaning contract or publishing dictionary data. No scheduled refresh or integration is implied.

## Inspector trial follow-up — 2026-12-04

Owner requested a reviewable enrichment experiment before adoption. Rechecked the Spanish index and raw-download pages: the same deprecation notice and snapshot dates remain displayed. The isolated [trial](../tasks/kaikki-dictionary-trial.md) uses bounded word-record requests to inspect source meanings without the large raw-dump import. This changes the evaluation sequence for a disposable trial, not the recommended production route. English glosses remain source evidence; no accepted translation yield, raw-dump parity or automatic acceptance is established.

## Adoption decision — 2026-12-04

The owner accepted the inspected source and requested automatic integration. The [integration task](../tasks/kaikki-flow-integration.md) promotes the provider into shared orchestration; this supersedes the inspector-only experiment. Existing transport, raw-dump and semantic-acceptance findings remain unchanged; no new external research was performed for the integration.

## Connection failure follow-up — 2026-12-05

[Inspection cleanup](../tasks/inspector-data-cleanup.md) reproduced a Node connection ETIMEDOUT for the public por JSONL endpoint; a subsequent request with a 2-second connection-family attempt window returned HTTP 200 and 19 senses across preposition/interjection records. A default-window request also succeeded subsequently, so a short connection window is a plausible contributor, not a proven explanation for every earlier failure. The old indefinite caching of failures was independently confirmed in code.

[Node 20 network documentation](https://nodejs.org/download/release/latest-v20.x/docs/api/net.html#netsetdefaultautoselectfamilyattempttimeoutvalue) documents a 250-ms default and the setter used by the inspector. The inspector now gives each address at least two seconds within the original provider deadline. Explicit failure categories and cooldown-based reuse allow the next run to recover. No requests carry sentences or song metadata; no response body was retained for this investigation.
