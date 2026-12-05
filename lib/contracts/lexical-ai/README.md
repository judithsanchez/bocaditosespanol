# Lexical AI contracts

Strict Zod 4 schemas define native structured outputs and inferred TypeScript types. This directory is independent of sentence translation.

| File               | Boundary                                                                              |
| ------------------ | ------------------------------------------------------------------------------------- |
| identity-input.ts  | Unrecognized/marked forms, source status and original sentence contexts               |
| identity-output.ts | Proposed identities plus per-occurrence candidate references and uncertainty          |
| lexical-target.ts  | Lemma/POS lexical identity; proper names distinguished from ordinary nouns            |
| review-input.ts    | New/incomplete identities, existing senses, source labels and known variants          |
| sense-proposal.ts  | Missing meanings, usage, regional/register labels and AI learner/commonness estimates |
| review-output.ts   | Proposed sense additions, uncertainty flags and bounded final lookup targets          |

Prompts and native API request builders: ../../ai/lexical/. Semantic validators check IDs, coverage, canonical spelling, name classification and references to existing meanings in addition to JSON shape.

Output is proposed evidence, not accepted dictionary data. No Prisma persistence migration is introduced: an acceptance/reconciliation writer and durable review completion are future integration. Never mark an identity completed merely because a DB entry exists. Source labels retain native labels without falsely classifying gender as register. Estimates are not measured frequencies or certified CEFR levels.

Round 1 v2 validates exact occurrence coverage, original surface/spans, canonical proposal spellings and candidate references. Context and occurrence decisions remain transient. Round 2 has no sentence fields.

Lexical review v2 adds `purpose` (`FILL_REQUIRED_GAPS` or `BROAD_REVIEW`), `frequencyEvidence`, and nullable lexeme-level `estimates`. Targeted checks must return null estimates and UNKNOWN sense estimates. `frequency-evidence.ts` distinguishes Spanish ELELex measurements from English EFLLex proxies. Missing coverage is not evidence of rarity. Semantic validation enforces these constraints after native structured-output validation.
