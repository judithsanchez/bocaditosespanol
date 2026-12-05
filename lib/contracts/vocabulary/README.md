# Vocabulary evidence and estimates

Focused Zod contracts with colocated inferred TypeScript types:

| File | Purpose |
| --- | --- |
| [target.ts](target.ts) | Lowercase NFC lemma plus POS; no source sentence or occurrence |
| [distribution.ts](distribution.ts) | A1–C1 and total normalized frequencies and document counts |
| [evidence.ts](evidence.ts) | Found, absent or unavailable source evidence; distinct native rows |
| [report.ts](report.ts) | Source hash/license, parsing diagnostics and exact target coverage |
| [ai-commonness.ts](ai-commonness.ts) | Future categorical commonness estimate |
| [ai-level.ts](ai-level.ts) | Future beginner/intermediate/advanced estimate; not CEFR |
| [ai-estimate.ts](ai-estimate.ts) | Future labeled AI judgment and model/prompt/date provenance |

ELELex integration supplies measurements only. It does not assign a word level, commonness, sense-level precision or grammatical difficulty. English proxy candidates are implemented for Spanish misses; AI invocation remains pending. The AI contract is a future output shape, not a calibrated classifier or acceptance policy. No automatic migration or permanent vocabulary writer exists.

[Source contract](../providers/elelex/README.md) · [Research and limits](../../../.ai/research/vocabulary-level-resources.md) · [All contracts](../README.md).

English fallback contracts: [candidate](english-proxy.ts), [entry](english-proxy-entry.ts), [report](english-proxy-report.ts). [EFLLex source contract](../providers/efllex/README.md).
