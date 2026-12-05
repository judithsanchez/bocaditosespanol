import { translationInputSchema } from '../contracts/translation/input';
import { translationOutputSchema } from '../contracts/translation/output';
export function validateTranslationOutput(inputValue: unknown, outputValue: unknown) {
	const input = translationInputSchema.parse(inputValue),
		output = translationOutputSchema.parse(outputValue);
	if (
		new Set(input.sentences.map((s) => s.sentenceId)).size !== input.sentences.length ||
		output.sentences.length !== input.sentences.length ||
		output.sentences.some((s, i) => s.sentenceId !== input.sentences[i].sentenceId)
	)
		throw Error('INVALID_SENTENCE_COVERAGE');
	if (
		output.sentences.some(
			(s) =>
				(!s.contextualTranslation?.trim() || !s.literalTranslation?.trim()) &&
				!s.reviewFlags.length,
		)
	)
		throw Error('MISSING_TRANSLATION_WITHOUT_REVIEW');
	return output;
}
