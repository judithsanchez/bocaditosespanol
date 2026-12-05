# Song grammar tracking catalogue

Drafted 2026-12-02. D33 accepts all twelve topic families below; commands remain excluded under D32. D34 accepts the **69 specific tracking topics**, their separate counts/rates and overlapping categories. Predicate implementation and linguistic validation remain open; this is not a validated detector or an exhaustive Spanish grammar taxonomy.

Related: [song schema](song-schema.md), [design task](../tasks/database-model-design.md), [curriculum research](../research/spanish-grammar-topic-shortlist.md). The [typed catalogue](../../lib/contracts/topics/grammar-topic-catalogue.ts) defines stable codes, labels, counting units and predicates. The isolated Prisma/Zod drafts now use this accepted tracking catalogue rather than the earlier three placeholder topics. No prompts, runtime stages or provider calls changed.

## Summary

| Accepted family | Accepted tracked topics | Count |
| --- | --- | --- |
| Indicative vs subjunctive | Subjunctive with wishes/desires; Subjunctive with emotions; Subjunctive with doubt or denied belief; Subjunctive with evaluations; Subjunctive in future-time clauses; Subjunctive in purpose clauses; Subjunctive in concessive clauses; Indicative in asserted subordinate content | 8 |
| Subjunctive tenses | Present subjunctive; Imperfect subjunctive; Perfect subjunctive; Pluperfect subjunctive | 4 |
| Past-tense contrasts | Preterite indicative; Imperfect indicative; Present perfect indicative; Pluperfect indicative | 4 |
| Hypothetical and counterfactual conditionals | Hypothetical present/future conditionals; Past counterfactual conditionals; Mixed-time conditionals | 3 |
| Uses of se and related clitics | Reflexive use; Reciprocal use; Pronominal use; Impersonal se; Passive se; Involuntary-event se construction; Reflexive + preterite | 7 |
| Object pronouns | Direct-object pronouns; Indirect-object pronouns; Combined object pronouns; Se replacing le/les before lo/la/los/las; Object pronouns before the verb; Object pronouns attached to the verb; Indirect-object doubling | 7 |
| Ser vs estar | Ser for identity/classification; Ser with an adjective; Estar with an adjective; Ser locating an event; Estar locating an entity | 5 |
| Prepositions | Por expressing cause; Por expressing duration; Por expressing route; Por expressing exchange; Para expressing purpose; Para expressing recipient/beneficiary; Para expressing deadline; Para expressing destination; Verb-governed prepositions | 9 |
| Reported speech and tense agreement | Reported statements; Reported questions; Reported content after a past reporting verb; Past main clause with past subjunctive | 4 |
| Verbal periphrases | Obligation periphrases; Progressive periphrases; Continuation periphrases; Repetition periphrases; Beginning an action; Stopping an action; Recent completion; Accumulated duration | 8 |
| Relative clauses | Relative que; Relative quien/quienes; Relative el que/el cual and variants; Relative lo que/lo cual; Possessive relative cuyo and variants; Relative clauses in the subjunctive | 6 |
| Future/conditional expressing conjecture | Future simple for present conjecture; Future perfect for prior-event conjecture; Conditional simple for past conjecture; Conditional perfect for earlier-past conjecture | 4 |

## Counting and interpretation

- Count **uses that actually occur**, not hypothetical mistakes or comparisons between absent alternatives. Having preterite and imperfect in the same song is not proof of a pedagogical contrast; these receive separate form counts.
- A count is scoped to its topic's unit: a verbal construction, clause, conditional relationship, pronoun or cluster, or another specified construction. Count a multiword construction once, not once per token. These internal recognition units do not add a frontend group payload (D24).
- Deduplicate each topic/unit pair in memory. Different topics may overlap, so family totals require an in-memory union of matched units when comparable; never sum child counts blindly. Do not persist the units, source text or occurrence identifiers.
- D28/D30 remove repeated passages for counting, preserving changed wording. D29 uses the same retained-word denominator for every topic's rate. Contextual interpretation still examines each original occurrence; passage selection/segmentation must not erase differences in interpretation.
- Form-and-structure topics still need disambiguation and compound recognition. The catalogue flag `requiresSemanticInterpretation` distinguishes use/meaning recognition from form recognition; it never waives D13's standard sentence-context input. Contextual tags require supported interpretation: a future form alone is not a conjecture, a `se` token alone is not reflexivity, and `que` alone is not a relative clause.
- Preserve the originally requested `REFLEXIVE_PRETERITE` as an intersection counted on the same construction. Never derive it by multiplying or taking the smaller of two independent counts.
- No command-specific topic is included. This does not erase imperative morphology from the dictionary or redefine another grammatical form. Whether a form occurs in a directive must be handled according to that topic's grammatical predicate, not by adding a commands category.
- Reports of speech can identify a past reporting sequence without proving a transformation of an unavailable original utterance. Do not invent the original quotation or claim a backshift was observed.
- Future/conditional conjecture categories differ from hypothetical conditional sentences. Their interpretations must be supported in context, even when the morphology overlaps.
- A provider lacking a predicate cannot report a successful zero. D39 supersedes whole-profile hiding: publish supported categories independently and hide unresolved categories. A category’s partial count must not be represented as a complete result. Supporting 69 tags structurally is not evidence that any analyzer implements them reliably or cheaply. Tool coverage and cost remain to be evaluated before integration.

## Versioning and validation

The linguistic catalogue remains `grammar-topics-draft-2`; no predicates changed. Storage/validation now use `grammar-aggregate-v2` with one explicit status for all 69 topics. READY requires an exact nonnegative count within the shared denominator; PENDING/UNRESOLVED/UNSUPPORTED/FAILED require null. No global readiness state suppresses supported topics. The student projection derives rates for READY topics only; catalogue filters require positive READY counts. Prisma/Zod enum parity remains checked. Schema validity does not establish linguistic coverage or accuracy.

The curriculum supports the linguistic families, while our IDs, partition, predicates and counting policy are application design choices. Primary references: Instituto Cervantes [B1–B2 inventory](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/02_gramatica_inventario_b1-b2.htm) and [C1–C2 inventory](https://cvc.cervantes.es/Ensenanza/Biblioteca_Ele/plan_curricular/niveles/02_gramatica_inventario_c1-c2.htm), checked 2026-12-02. Exact recognition rules, dialectal coverage and acceptable evidence still require validation; these files do not claim universal learner difficulty or measured accuracy.

