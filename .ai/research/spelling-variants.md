---
status: complete
created: 2026-12-01
last_checked: 2026-12-01
---

# Spelling variants and uncertain dictionary lookup

## Question and scope

The [design workshop](../tasks/database-model-design.md) asks how to handle the user-supplied `saoko` → `saoco` relationship, then `apretao`, `apretadito` and `apretaito`, while preserving original spelling, context and canonical dictionary reuse. This is a bounded terminology/model investigation, not an executed spelling resolver, accepted lexical mapping or expression feature.

## Evidence

- [RAE/ASALE: definition of grapheme](https://temporalweb.asale.org/ortograf%C3%ADa/definici%C3%B3n-de-grafema), checked 2026-12-01, describes *variantes gráficas*: different written realizations may represent the same spoken word. This supports the general term spelling/orthographic variant, not the validity of every proposed pair.
- [ASALE: saoco, saoca](https://www.asale.org/damer/saoco), checked 2026-12-01, records Cuban noun/adjective senses. The inspected entry does not establish the `saoko` alias or its contextual musical meaning. A dictionary headword match is therefore insufficient evidence for choosing a sense or claiming exhaustive semantic coverage.
- The user supplies `saoko`/`saoco` as the motivating pair. Treat it as the model example pending lexical evidence, rather than claiming an authoritative source verified the exact relationship or every use. A deliberate spelling could be labeled stylized when evidence supports that interpretation; do not default to typo.

## Model recommendation

Retain WrittenForm identity and add a typed, evidence-bearing relation between source and target written forms. Resolve the target through existing form analyses to canonical entries. Keep spelling variation separate from grammatical inflection and from semantic relations. Target a form ID rather than automatically rewriting characters or merging entries with similar spelling. This also permits a variant to point to an inflected form without losing its grammatical analysis.

Exact lookup remains first. Known accepted variants can provide additional candidates; spelling/phonetic similarity can propose candidates but must not establish dictionary facts. Preserve multiple interpretations, scope restrictions and unknown outcomes. Names/titles and ordinary lexical uses must not be silently conflated. Variant lookup must not indiscriminately inherit every target sense or assume regional/register labels are identical.

A follow-up [Apertium probe](../knowledge-base/dependencies/apertium.md#follow-up-classification-and-missing-vocabulary) on 2026-12-01 marked both `saoko` and `saoco` unknown. No other source was checked for this pair. Failure to recognize a word cannot prove a typo. The current project has no implemented spelling-variant resolver. Source selection and validation rules remain open; no AI call or prompt modification was performed.

## Next step

Discuss proposed D12 in the [design document](../knowledge-base/database-design.md): include verified spelling links while preserving unresolved suggestions separately. Recheck lexical evidence and source coverage when selecting an actual resolver. Original activity wording remains unchanged, and no lyric sentence is persisted by the independent variant relation.

## Sound loss, appreciative formation and sentence context

Additional primary sources checked 2026-12-01:

- [University of Valladolid journal article on linguistic variation](https://revistas.uva.es/index.php/redd/es/article/download/2446/1973/4373), section on intervocalic /d/ elision: documents the phenomenon, particularly in participial -ado. This supports the process distinction, not automatic validation of any character-deletion rule or source-specific word.
- [RAE/ASALE: diminutive suffix](https://temporalweb.asale.org/gtg/sufijo-diminutivo): diminutives may convey size, attenuation or evaluation; they do not always literally mean small.
- [RAE/ASALE: appreciative affixes](https://temporalweb.asale.org/gram%C3%A1tica/morfolog%C3%ADa/introducci%C3%B3n-caracter%C3%ADsticas-generales-de-los-afijos-apreciativos): appreciative formation is treated as derivation, with some properties shared with inflection, and can express multiple nuances including intensification.
- [RAE: apretado](https://temporalweb.asale.org/diccionario-estudiante/apretado): lists a participial link to `apretar` and adjectival usage. This supports retaining possible lexical/grammatical alternatives rather than blindly reducing every instance to the verb.

Analysis of the user-supplied examples, inferred from those processes: `apretao` can represent /d/ loss from `apretado`; `apretadito` is an appreciative/diminutive formation on that base; `apretaito` can combine that formation with /d/ loss. The original containing sentence is needed for interpreting role, meaning and expressive nuance. No sentence was supplied here, so these are candidate analyses, not a resolved contextual reading. The later Apertium standalone probe recognized both adjective/participle analyses of `apretado` but marked the three modified forms unknown; it does not validate their contextual interpretation.

Keep sound/spelling variants separate from derivational information, and preserve both when combined. Whether a productive derived form receives a separate canonical entry or a compositional analysis remains a schema decision; lexicalized meanings must not be flattened away. Sentence context can reduce uncertainty but cannot guarantee certainty.

Accepted [D13](../knowledge-base/decisions/contextual-word-processing.md) makes original word + containing sentence + identified target occurrence the standard word-analysis input, including AI analysis/enrichment. Only validated independent lexical results persist. This does not add expression extraction or authorize a prompt/code change during the workshop.

Related planned implementation: [classification-first enrichment](../tasks/classification-first-enrichment.md) uses these findings; its recorded scope does not imply tool selection or implemented behavior.
