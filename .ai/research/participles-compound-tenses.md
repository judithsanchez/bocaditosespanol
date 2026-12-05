---

Implementation observations below are historical. The old code was removed on 2026-12-04; source links use the corresponding Git revision. Current contracts and design are in `lib/contracts` and `docs/design`.
status: complete
created: 2026-12-01
last_checked: 2026-12-01
---

# Participles, adjective entries and compound verbal groups

## Question

For the [database workshop](../tasks/database-model-design.md), distinguish the lexical/grammatical analyses of `apretado` and the separate tokens versus combined grammar of the user-provided illustration `he pensado en ti`. These are grammatical illustrations, not stored song occurrences. No AI, parser or database write was executed.

## Primary evidence checked 2026-12-01

- [RAE: apretado](https://temporalweb.asale.org/diccionario-estudiante/apretado) lists both a participle reference to `apretar` and adjective senses. This supports separate lexical analyses without forcing every occurrence to the infinitive.
- [RAE/ASALE: participio](https://temporalweb.asale.org/gtg/participio) describes the participle as non-finite, notes properties shared with adjectives and explains that participles are invariable in compound tenses with `haber`. Adjectival versus verbal interpretation may require more than a simple neighboring-word rule.
- [RAE/ASALE: classification of tenses, section 23.1](https://temporalweb.asale.org/gram%C3%A1tica/sintaxis/introducci%C3%B3n-el-concepto-de-tiempo-verbal-clasificaci%C3%B3n-de-los-tiempos) identifies `haber` plus the main verb's participle as the structure of compound tenses. Present `haber` plus participle yields the pretérito perfecto compuesto.

Application to the supplied illustration: `he` is first-person singular present indicative of auxiliary `haber`; `pensado` is the participle of `pensar`; `he pensado` jointly expresses first-person singular pretérito perfecto compuesto of `pensar`. The group tense is not an intrinsic standalone property of `pensado`. Its ending does not identify a male subject; in this construction the participle is invariable. `en` and `ti` remain separate tokens outside this two-token compound-tense group.

## Design recommendation

Retain word tokens and reusable form analyses. Add a separate temporary construction/group analysis referencing occurrence IDs and roles, with group-level features. This lets the UI explain a selected word and the grammatical construction it participates in without making the construction a new idiom dictionary entry. Do not assume every group can be found by adjacent-token matching alone; recognition and ambiguity policy remain to be evaluated.

For `apretado`, the proposed dictionary represents a verbal participle analysis linked to `apretar` and an adjective analysis linked to lexical `apretado` with its senses. Context selects the occurrence interpretation while the dictionary retains alternatives. Exact identity/derivational linkage remains part of the schema discussion, not implemented behavior.

Current [token identification](https://github.com/judithsanchez/bocaditosespanol/blob/be0cb88aa8a2b783435d9a9f9a179731d55bf49c/lib/pipelines/steps/TokenIdentificationStep.ts) delegates splitting to TokenFactory; inspected [token types](https://github.com/judithsanchez/bocaditosespanol/blob/1992cb98b74d8eb0324f3882d8b597ac39397272/lib/types/token.ts) do not define this proposed occurrence-group contract. This was source inspection, not a tokenizer execution or end-to-end recognition test. No candidate morphology tool was tested for contextual compound-tense recognition in this investigation.

## Boundaries and next step

Under [D13](../knowledge-base/decisions/contextual-word-processing.md), actual sentence group membership, token order/positions and contextual selections are temporary activity data, not server-side dictionary provenance. Independently generated compound paradigm forms may still be stored as supported forms under D03, with an explicit representation; they are not stored lyric-derived groups or separate meanings for every conjugation. Persisted idiomatic expression entries remain deferred under D10.

Discuss proposed D14 in the [design document](../knowledge-base/database-design.md), then define the operation-specific transient output contract and evaluate grouping before implementation. No prompt, AI provider, schema or dependency was modified. Recheck when selecting a syntactic analyzer or finalizing grammar enums.

Related planned implementation: [classification-first enrichment](../tasks/classification-first-enrichment.md) uses these findings; its recorded scope does not imply tool selection or implemented behavior.
