import { z } from 'zod/v4';
import { lexicalTargetSchema } from '../lexical-ai/lexical-target';
export const tokenRunWordSchema = z
	.object({
		form: z.string(),
		occurrenceIds: z.array(z.string()),
		state: z.enum(['READY', 'NAME', 'NON_LEXICAL', 'REVIEW', 'RETRY']),
		meanings: z.array(z.string()),
		standardForms: z.array(z.string()),
		entries: z.array(
			z
				.object({
					target: lexicalTargetSchema,
					role: z.enum(['MATCHED', 'ALTERNATIVE']),
					meanings: z.array(z.string()),
					origin: z.enum(['SOURCE', 'AI', 'MIXED', 'NONE']),
				})
				.strict(),
		),
		decompositions: z.array(
			z.array(
				z
					.object({
						lemma: z.string(),
						partOfSpeech: z.string(),
						englishMeanings: z.array(z.string()),
					})
					.strict(),
			),
		),
		identities: z.array(lexicalTargetSchema),
		reasons: z.array(z.string()),
		origin: z.enum(['SOURCE', 'AI', 'MIXED', 'NONE']),
	})
	.strict();
export const tokenRunResultSchema = z
	.object({
		version: z.literal('token-run-v1'),
		state: z.enum(['READY', 'NEEDS_ATTENTION']),
		words: z.array(tokenRunWordSchema),
		excludedOccurrences: z.number().int().nonnegative(),
		counts: z
			.object({
				ready: z.number().int().nonnegative(),
				names: z.number().int().nonnegative(),
				nonLexical: z.number().int().nonnegative(),
				review: z.number().int().nonnegative(),
				retry: z.number().int().nonnegative(),
			})
			.strict(),
	})
	.strict()
	.superRefine((result, ctx) => {
		const invalid = (message: string) => ctx.addIssue({ code: 'custom', message });
		if (new Set(result.words.map((w) => w.form)).size !== result.words.length)
			invalid('Duplicate written form');
		const ids = result.words.flatMap((w) => w.occurrenceIds);
		if (new Set(ids).size !== ids.length) invalid('Duplicate occurrence');
		const states = {
			ready: 'READY',
			names: 'NAME',
			nonLexical: 'NON_LEXICAL',
			review: 'REVIEW',
			retry: 'RETRY',
		};
		for (const [key, state] of Object.entries(states))
			if (
				result.counts[key as keyof typeof result.counts] !==
				result.words.filter((w) => w.state === state).length
			)
				invalid('Count mismatch');
		if (result.state === 'READY' && (result.counts.review || result.counts.retry))
			invalid('Unresolved run marked ready');
		for (const word of result.words) {
			if (word.form !== word.form.normalize('NFC').toLocaleLowerCase('es'))
				invalid('Noncanonical form');
			if (
				word.state === 'READY' &&
				!word.meanings.length &&
				!word.decompositions.some((d) => d.length && d.every((c) => c.englishMeanings.length))
			)
				invalid('Ready form lacks usable meaning');
		}
	});
export type TokenRunWord = z.infer<typeof tokenRunWordSchema>;
export type TokenRunResult = z.infer<typeof tokenRunResultSchema>;
