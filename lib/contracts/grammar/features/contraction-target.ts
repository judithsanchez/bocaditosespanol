import { z } from 'zod';
export const prepositionGrammarContractsWithSchema = z.enum(['ARTICLE', 'PRONOUN']);
export type PrepositionGrammarContractsWith = z.infer<typeof prepositionGrammarContractsWithSchema>;
