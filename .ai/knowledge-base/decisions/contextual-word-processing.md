---
status: accepted
date: 2026-12-01
---

# Sentence context is standard input for word processing

## Scope update — 2026-12-05

The [two-stage lexical enrichment decision](../lexical-ai-workflow.md) supersedes the blanket sentence requirement below for reusable dictionary enrichment. Identity recovery now receives original sentences (v2); lexical review runs without sentences. Context remains necessary when selecting the reading used in an occurrence. Historical retention claims below are also subject to the later user/admin translation-storage decision.

## Original decision

Explicit user direction on 2026-12-01, prompted by `saoko`, `apretao`, `apretadito` and `apretaito`: **processing a word/token from learning material carries its original containing sentence and identifies the target occurrence. Any AI request interpreting or enriching that word receives this context, not just an isolated spelling or inferred lemma.** This is the standard process, not an exceptional fallback for unusual words.

This refines canonicalization decision D05; it does not replace canonical-entry storage. Use deterministic lookup/morphology first where useful, but retain original wording and context throughout resolution. A lemma and candidate analyses supplement the original input instead of replacing it. Local word-only dictionary/generator helpers may use their narrower interfaces inside this contextual workflow; their outputs do not by themselves choose the contextual interpretation. No requirement to send sentence text to every third-party morphology endpoint is introduced.

The subsequent [classification-first decision D15/D16](classification-first-enrichment.md) records replacing the separate AI grammar-generation pass with contextual classification plus programmatic form population. It also explicitly keeps literal/natural sentence translations out of all durable storage. That planned orchestration change preserves this decision's original-context requirement.

## Temporary input and result boundary

The future processing contract must carry:

- Original written token/form and its containing sentence or previously established coherent learning unit, without silently rewriting either.
- An unambiguous target occurrence, such as a validated span and temporary request ID, so repeated identical words are distinguishable. Exact indexing/offset conventions remain implementation details.
- Candidate canonical entries, spelling/phonetic variants, morphological analyses and known reusable dictionary information when available.
- Relevant surrounding context and known language/region metadata when needed and available within the permitted material; do not fabricate context or infer a sense only from artist identity.

The result separates the current occurrence's interpretation/uncertainty from reusable lexical facts. A contextual choice must not overwrite the dictionary's other valid senses or globally establish a speculative alias. Reusing stored meanings does not justify reusing a contextual interpretation solely by word spelling. Batching/deduplication must preserve each target occurrence and its sentence association.

This does not force a fresh AI call for every occurrence when existing validated results suffice. Whenever AI word analysis/enrichment is needed, its request includes the original context. Separate dictionary-maintenance jobs without source material must explicitly operate without occurrence context, never manufacture a lyric sentence or be mistaken for contextual token analysis; their detailed contract remains open.

```mermaid
flowchart TD
    I["Original word + containing sentence<br/>target occurrence identified"] --> R["Context-aware resolution<br/>local lookup and morphology; AI when needed"]
    R --> O["Occurrence interpretation<br/>temporary activity data"]
    R --> V["Validate reusable lexical facts"]
    V --> D["Dictionary storage<br/>entries, forms, grammar and accepted relations"]
```

## Storage and retention

Using a sentence during processing is distinct from persisting it. Keep sentence context, spans, prompts, raw contextual responses and sentence-derived interpretations out of server dictionary records, durable job payloads, logs, analytics, backups and revision/provenance payloads. Persist only validated independent lexical data; do not retain an ordered occurrence index capable of reconstructing lyrics. Evidence may identify tools/models/versions and permitted independent references without embedding the sentence.

The existing [lyric retention decision](lyric-retention.md) remains authoritative: full lyric payloads are transient; only explicitly owner-selected eligible excerpts may use the previously accepted browser-local cache. This decision adds no broader cache permission and does not claim anything about an AI provider's own retention. Provider configuration and logging controls require verification when implementing the flow.

## Linguistic implications

The [variant investigation](../../research/spelling-variants.md) distinguishes written variants reflecting sound loss, diminutive/appreciative derivation, grammatical inflection and canonical lexical identity. Preserve multiple transformations when they coexist. Context can help resolve adjective versus verbal use and the nuance of a diminutive; it does not guarantee an unambiguous answer. Missing tool coverage remains uncertainty, not proof of an invalid word.

## Implementation status

Accepted product/process requirement, **not yet implemented**. No prompts, schemas, provider configuration, calls or stored datasets were changed or exercised to record it. Future Prisma design must not turn the temporary word-processing contract into a persistent sentence table. The [design task](../../tasks/database-model-design.md) tracks contract work and final documentation publication.
