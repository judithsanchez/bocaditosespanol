---
status: complete
created: 2026-12-02
last_checked: 2026-12-02
---

# Challenging Spanish grammar: topic selection

## Scope and related work

Support the owner's selection of song-discovery grammar topics in the [database workshop](../tasks/database-model-design.md) and [song schema](../knowledge-base/song-schema.md). Commands are excluded by user instruction. This is a teaching shortlist, not a learner study or a verified detector catalogue.

## Primary evidence

Checked 2026-12-02: Instituto Cervantes [B1–B2 grammar inventory](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_b1-b2.htm) and [C1–C2 grammar inventory](https://cvc.cervantes.es/Ensenanza/Biblioteca_Ele/plan_curricular/niveles/02_gramatica_inventario_c1-c2.htm). Relevant sections cover pronouns, verbal tense/mood, verbal constructions and subordinate clauses. These curricula document teaching content and progression; they do not rank universal learner difficulty or establish prevalence in songs.

## Accepted families; specific catalogue in design

D33 accepted all twelve families on 2026-12-02: indicative/subjunctive choice; subjunctive tense selection; past-tense contrasts; hypothetical/counterfactual conditionals; uses of `se`; object-pronoun combinations and placement; `ser`/`estar`; preposition choices including `por`/`para`; tense agreement and reported speech; verbal periphrases; relative clauses; future/conditional uses expressing conjecture.

Selection and priority are pedagogical judgments to review with the teacher, sensitive to learner background and level. Some families describe a contrast or contextual interpretation rather than a single morphological tag. Before adding enum values, specify observable subtopics and counting rules; do not count every occurrence of a verb as evidence of a particular nuanced use. The user accepted the families explicitly; that does not validate any proposed detector or counting predicate. No tool coverage or automatic accuracy has been tested.

## Next step and revisit

The [tracking catalogue](../knowledge-base/song-grammar-topics.md) proposes specific predicates for all accepted families. Review those definitions and validate contextual recognition. Revisit when the learner audience, curriculum priorities or selected analyzer changes. No prompts, provider calls or schema enums changed for this research.
