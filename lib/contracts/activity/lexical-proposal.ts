import { grammarSchema } from '../grammar/grammar';
import { partOfSpeechSchema } from '../grammar/part-of-speech';
import { id } from '../shared/id';
import { text } from '../shared/text';
import { z } from 'zod';
// A lexical proposal is not an accepted dictionary record. The app resolves identity and evidence.
export const lexicalProposalSchema = z
	.object({
		proposalId: id,
		occurrenceId: id,
		lemma: text,
		partOfSpeech: partOfSpeechSchema,
		grammar: grammarSchema.nullable(),
	})
	.strict()
	.refine(
		(v) => v.grammar === null || v.partOfSpeech === v.grammar.partOfSpeech,
		'Proposal POS mismatch',
	);
export type LexicalProposal = z.infer<typeof lexicalProposalSchema>;
