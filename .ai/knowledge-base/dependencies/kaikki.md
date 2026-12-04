# Kaikki / Wiktionary morphology data

Originally investigated 2026-12-01. **Adopted for automatic non-AI lexical enrichment on 2026-12-04.** See the [comparison](../../research/spanish-morphology-tools.md) and [investigation task](../../tasks/grammar-tool-investigation.md).

Dictionary-source follow-up checked 2026-12-04: see the [focused research and executed samples](../../research/kaikki-spanish-dictionary.md). Twelve of thirteen sampled JSONL paths returned usable JSON; this is not a coverage benchmark. English-edition Spanish entries supply English glosses, but explanatory glosses must not be copied into the translation-only sense contract. The convenient postprocessed download is deprecated; raw-dump mapping and semantic acceptance remain unimplemented; selected source attribution is retained in the evidence report. The older morphology probe below remains historical evidence.

## Access and capabilities

[Kaikki Spanish](https://kaikki.org/dictionary/Spanish/index.html) exposes machine-readable Wiktionary extractions across parts of speech. JSON records can include grammatical forms and tags. Local import/indexing needs no API key or generative-AI tokens. It is a downloadable lexicon, not a guaranteed low-latency conjugation API.

## Executed check

Fetched the linked [hablar JSONL](https://kaikki.org/dictionary/Spanish/meaning/h/ha/hablar.jsonl) anonymously: 52,111 bytes, one verb entry, 303 form records. The inspected subset included `hablás` with `vos-form`, `hablamos` with present/preterite alternatives, and `hablemos` with subjunctive and imperative tags. Records also represent negative commands and multiword/reflexive constructions; count is not unique single-word forms. No whole-dump download, general reverse index or full coverage check was performed.

The [entry page](https://kaikki.org/dictionary/Spanish/meaning/h/ha/hablar.html) identifies extraction 2026-10-30 from the English Wiktionary dump dated 2026-10-01. Its data is postprocessed and may merge other sources. The site marks older postprocessed downloads deprecated and points to [raw downloads](https://kaikki.org/dictionary/rawdata.html). A Wiktionary edition is the source dictionary's language, not a guarantee that all entries are Spanish: filter the target language explicitly.

## Limits and storage

Import only morphology fields needed by the project; definitions/examples are excluded from the agreed sense contract. Full dump acquisition, language filtering, malformed records and tag mapping need a separate import evaluation. No numerical hosted quota or service guarantee was verified; use a downloaded versioned snapshot rather than scraping entry pages on every request.

[Wiktionary licensing](https://en.wiktionary.org/wiki/Wiktionary:CC-BY-SA) and provenance of the selected extraction/merged sources need review before redistribution. Do not assume a tool's code license governs all extracted data or that anonymous download means unrestricted reuse.

**Verdict:** useful broader candidate or cross-check, with more extraction complexity than UniMorph. One successful entry is insufficient evidence of Spanish-wide quality or regional completeness.

## Adopted flow — 2026-12-04

After inspecting the trial, the owner adopted Kaikki as part of normal processing. [KaikkiDictionaryService](../../../lib/linguistics/KaikkiDictionaryService.ts) now lives in shared backend code. `SongOrchestrator.prepareLexicon` calls the injected provider after morphology; the inspector always injects it and loads meanings automatically. The former trial adapter, manual button and separate enrichment endpoint were removed.

[Source-evidence contracts](../../../lib/contracts/dictionary-evidence-contracts.ts) provide strict Zod schemas and inferred types, separate from dictionary writes. Only selected senses/forms/tags/references/provenance survive raw parsing; the orchestrator validates returned seed coverage. Only unique independent eligible words and candidate lemmas leave the process. Bounded requests, reference traversal, memory caching and per-word failures remain. All source meanings stay independent of sentence context. No accepted dictionary writer, Prisma migration or AI invocation is implied.

Selected-song evidence: 453 lookups across initial words and reference targets; 416 found, 31 absent, six skipped and no failed/invalid results. Those returned 654 source entries and 1,468 lexical gloss senses. Source senses/POS stay distinct; source forms are visible without merging them into Apertium/UniMorph grammar. Repeat processing used zero external requests. Browser tables and links verified. [Trial task](../../tasks/kaikki-dictionary-trial.md) records validation and limits.

The source is adopted; the hosted postprocessed sample transport still has the documented limitations. Maintained raw-dump parity, English-equivalent acceptance, full coverage and refresh reconciliation remain separate work. Provenance and attribution travel with transient results. See the [integration task](../../tasks/kaikki-flow-integration.md) for validation.
