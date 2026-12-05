import { count } from '../shared/count';
import { lexicalKey } from '../shared/lexical-key';
import { lemmaKey } from './lemma-key';
import { lemmaParadigmStateSchema } from './lemma-paradigm-state';
import { lemmaReferenceSchema } from './lemma-reference';
import { nonempty } from './nonempty';
import { paradigmFormSchema } from './paradigm-form';
import { z } from 'zod';
export const lemmaParadigmSchema = lemmaReferenceSchema
	.extend({
		key: nonempty,
		tool: z.literal('UNIMORPH'),
		version: nonempty,
		retrievedAt: z.string().datetime(),
		state: lemmaParadigmStateSchema,
		forms: z.array(paradigmFormSchema),
		ignoredDatasetRows: count,
		reason: nonempty.optional(),
	})
	.strict()
	.superRefine((v, ctx) => {
		const invalid = (message: string) => ctx.addIssue({ code: 'custom', message });
		if (v.key !== lemmaKey(v)) invalid('Lemma key mismatch');
		if ((v.state === 'AVAILABLE') !== v.forms.length > 0) invalid('Paradigm state mismatch');
		if (new Set(v.forms.map((f) => f.form)).size !== v.forms.length) invalid('Duplicate forms');
		for (const f of v.forms)
			for (const a of f.analyses) {
				if (
					a.components.length !== 1 ||
					a.components.some(
						(c) =>
							lexicalKey(c.lemma) !== lexicalKey(v.lemma) ||
							c.grammar.partOfSpeech !== v.partOfSpeech,
					)
				)
					invalid('Foreign paradigm analysis');
			}
	});
export type LemmaParadigm = z.infer<typeof lemmaParadigmSchema>;
