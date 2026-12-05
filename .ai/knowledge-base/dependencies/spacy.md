# spaCy Spanish pipelines

Checked 2026-12-01. **Documentation-only candidate; not installed or executed.** See the [comparison](../../research/spanish-morphology-tools.md) and [investigation task](../../tasks/grammar-tool-investigation.md).

## Access and capabilities

[Spanish pipelines](https://spacy.io/models/es) include small/medium/large news-language models and a transformer pipeline. [Linguistic features](https://spacy.io/usage/linguistic-features) document lemma, part-of-speech and morphological annotations. A local Python pipeline requires no API key or per-token provider bill; model download, memory and CPU are still required.

These pipelines can include trained statistical models: they are not purely dictionary/rule tools, even though they do not require calling a generative AI provider. They predict contextual annotations rather than enumerate every dictionary interpretation. spaCy is not a Spanish conjugation-paradigm generator.

## Limits and recommendation

Library code is [MIT licensed](https://github.com/explosion/spaCy/blob/master/LICENSE); inspect the exact selected model's license and sources separately. The model page failed to load detailed release metadata during this review, so no particular model version/license, speed or accuracy is claimed. News-domain training does not establish quality on lyrics, regional speech or isolated words.

**Verdict:** candidate for temporary contextual disambiguation, complementary to a persistent form index. Keep sentence context in the existing permitted transient boundary and never persist one predicted interpretation as the only dictionary-wide possibility. Native schema mapping and an isolated model evaluation remain future work. No hosted quota applies to local processing.
