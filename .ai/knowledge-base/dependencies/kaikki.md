# Kaikki / Wiktionary morphology data

Checked 2026-12-01. **Candidate dataset, not integrated.** See the [comparison](../../research/spanish-morphology-tools.md) and [investigation task](../../tasks/grammar-tool-investigation.md).

Dictionary-source follow-up checked 2026-12-04: see the [focused research and executed samples](../../research/kaikki-spanish-dictionary.md). Twelve of thirteen sampled JSONL paths returned usable JSON; this is not a coverage benchmark. English-edition Spanish entries supply English glosses, but explanatory glosses must not be copied into the translation-only sense contract. The convenient postprocessed download is deprecated; raw-dump mapping, attribution and semantic acceptance remain unimplemented. The older morphology probe below remains historical evidence.

## Access and capabilities

[Kaikki Spanish](https://kaikki.org/dictionary/Spanish/index.html) exposes machine-readable Wiktionary extractions across parts of speech. JSON records can include grammatical forms and tags. Local import/indexing needs no API key or generative-AI tokens. It is a downloadable lexicon, not a guaranteed low-latency conjugation API.

## Executed check

Fetched the linked [hablar JSONL](https://kaikki.org/dictionary/Spanish/meaning/h/ha/hablar.jsonl) anonymously: 52,111 bytes, one verb entry, 303 form records. The inspected subset included `hablás` with `vos-form`, `hablamos` with present/preterite alternatives, and `hablemos` with subjunctive and imperative tags. Records also represent negative commands and multiword/reflexive constructions; count is not unique single-word forms. No whole-dump download, general reverse index or full coverage check was performed.

The [entry page](https://kaikki.org/dictionary/Spanish/meaning/h/ha/hablar.html) identifies extraction 2026-10-30 from the English Wiktionary dump dated 2026-10-01. Its data is postprocessed and may merge other sources. The site marks older postprocessed downloads deprecated and points to [raw downloads](https://kaikki.org/dictionary/rawdata.html). A Wiktionary edition is the source dictionary's language, not a guarantee that all entries are Spanish: filter the target language explicitly.

## Limits and storage

Import only morphology fields needed by the project; definitions/examples are excluded from the agreed sense contract. Full dump acquisition, language filtering, malformed records and tag mapping need a separate import evaluation. No numerical hosted quota or service guarantee was verified; use a downloaded versioned snapshot rather than scraping entry pages on every request.

[Wiktionary licensing](https://en.wiktionary.org/wiki/Wiktionary:CC-BY-SA) and provenance of the selected extraction/merged sources need review before redistribution. Do not assume a tool's code license governs all extracted data or that anonymous download means unrestricted reuse.

**Verdict:** useful broader candidate or cross-check, with more extraction complexity than UniMorph. One successful entry is insufficient evidence of Spanish-wide quality or regional completeness.
