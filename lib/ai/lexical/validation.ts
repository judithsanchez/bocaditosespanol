import { identityRecoveryInputSchema } from '../../contracts/lexical-ai/identity-input';
import { identityRecoveryOutputSchema } from '../../contracts/lexical-ai/identity-output';
import { lexicalReviewInputSchema } from '../../contracts/lexical-ai/review-input';
import { lexicalReviewOutputSchema } from '../../contracts/lexical-ai/review-output';
const assert = (condition: boolean, message: string) => {
	if (!condition) throw new Error(message);
};
const canonical = (text: string) => text === text.trim().normalize('NFC').toLocaleLowerCase('es');
export function validateIdentityInput(value: unknown) {
	const input = identityRecoveryInputSchema.parse(value);
	const ids = new Set<string>();
	for (const item of input.items) {
		assert(canonical(item.writtenForm), 'Noncanonical input spelling');
		const sentenceIds = new Set<string>();
		for (const context of item.contexts) {
			assert(!sentenceIds.has(context.sentenceId), 'Repeated sentence context');
			sentenceIds.add(context.sentenceId);
			for (const occurrence of context.occurrences) {
				assert(!ids.has(occurrence.occurrenceId), 'Duplicate occurrence ID');
				ids.add(occurrence.occurrenceId);
				assert(
					occurrence.end > occurrence.start &&
						context.text.slice(occurrence.start, occurrence.end) === occurrence.surface,
					'Invalid occurrence span',
				);
				assert(
					occurrence.surface.normalize('NFC').toLocaleLowerCase('es') === item.writtenForm,
					'Occurrence form mismatch',
				);
			}
		}
	}
	assert(
		new Set(input.items.map((i) => i.itemId)).size === input.items.length,
		'Duplicate input ID',
	);
	return input;
}
export function validateIdentityRecovery(inputValue: unknown, outputValue: unknown) {
	const input = validateIdentityInput(inputValue),
		output = identityRecoveryOutputSchema.parse(outputValue);
	assert(
		new Set(input.items.map((i) => i.itemId)).size === input.items.length,
		'Duplicate input ID',
	);
	assert(
		output.items.length === input.items.length &&
			output.items.every((v, i) => v.itemId === input.items[i].itemId),
		'Identity result coverage mismatch',
	);
	output.items.forEach((item, index) => {
		assert(
			(item.outcome === 'PROPOSED') === item.candidates.length > 0,
			'Identity outcome mismatch',
		);
		const seen = new Set<string>();
		const candidateIds = new Set(item.candidates.map((c) => c.candidateId));
		assert(candidateIds.size === item.candidates.length, 'Duplicate candidate ID');
		const occurrences = input.items[index].contexts.flatMap((c) => c.occurrences);
		assert(
			item.occurrences.length === occurrences.length &&
				item.occurrences.every((o, i) => o.occurrenceId === occurrences[i].occurrenceId),
			'Occurrence coverage mismatch',
		);
		const used = new Set<string>();
		for (const occurrence of item.occurrences) {
			assert(
				(occurrence.outcome === 'MATCHED') === occurrence.candidateIds.length > 0,
				'Occurrence outcome mismatch',
			);
			assert(
				new Set(occurrence.candidateIds).size === occurrence.candidateIds.length,
				'Duplicate match',
			);
			for (const id of occurrence.candidateIds) {
				assert(candidateIds.has(id), 'Foreign candidate reference');
				used.add(id);
			}
		}
		assert(used.size === candidateIds.size, 'Unused candidate');
		assert(
			item.outcome !== 'NON_LEXICAL' || item.occurrences.every((o) => o.outcome === 'NON_LEXICAL'),
			'Nonlexical outcome mismatch',
		);

		for (const c of item.candidates) {
			assert(canonical(c.standardForm) && canonical(c.lemma), 'Noncanonical proposal spelling');
			assert(
				c.kind === 'PROPER_NAME'
					? c.partOfSpeech === 'NOUN' && c.nameKind !== null
					: c.nameKind === null,
				'Invalid name classification',
			);
			assert(
				c.relation !== 'SAME_FORM' || c.standardForm === input.items[index].writtenForm,
				'Same-form proposal changes spelling',
			);
			const key = JSON.stringify([c.standardForm, c.lemma, c.partOfSpeech, c.kind, c.nameKind]);
			assert(!seen.has(key), 'Duplicate identity proposal');
			seen.add(key);
		}
	});
	return output;
}
export function validateLexicalReview(inputValue: unknown, outputValue: unknown) {
	const input = lexicalReviewInputSchema.parse(inputValue),
		output = lexicalReviewOutputSchema.parse(outputValue);
	assert(
		new Set(input.items.map((i) => i.target.targetId)).size === input.items.length,
		'Duplicate review input ID',
	);
	assert(
		output.items.length === input.items.length &&
			output.items.every((v, i) => v.targetId === input.items[i].target.targetId),
		'Review result coverage mismatch',
	);
	const targetIds = new Set(input.items.map((i) => i.target.targetId));
	output.items.forEach((row, index) => {
		const hasAdditions = !!(
			row.senses.length ||
			row.additionalLookupTargets.length ||
			row.estimates !== null
		);
		assert((row.outcome === 'PROPOSALS') === hasAdditions, 'Review outcome mismatch');
		assert(
			row.outcome !== 'UNRESOLVED' || row.flags.length > 0,
			'Unresolved review requires a flag',
		);
		if (input.purpose === 'FILL_REQUIRED_GAPS') {
			assert(row.estimates === null, 'Unexpected optional estimates');
			assert(
				row.senses.every(
					(s) => s.learnerLevelEstimate === 'UNKNOWN' && s.commonnessEstimate === 'UNKNOWN',
				),
				'Unexpected sense estimates',
			);
		}
		const meaningIds = new Set(input.items[index].existingMeanings.map((m) => m.meaningId));
		for (const sense of row.senses)
			assert(
				sense.existingMeaningId === null || meaningIds.has(sense.existingMeaningId),
				'Foreign meaning ID',
			);
		for (const t of row.additionalLookupTargets) {
			assert(!targetIds.has(t.targetId), 'Duplicate or existing lookup target ID');
			targetIds.add(t.targetId);
			assert(canonical(t.lemma), 'Noncanonical lookup lemma');
			assert(
				t.kind === 'PROPER_NAME'
					? t.partOfSpeech === 'NOUN' && t.nameKind !== null
					: t.nameKind === null,
				'Invalid lookup name classification',
			);
		}
	});
	return output;
}
