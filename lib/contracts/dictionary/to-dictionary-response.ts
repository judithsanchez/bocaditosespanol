import { regionSchema } from './region';
import { DictionaryResponse, dictionaryResponseSchema } from './response';
import { dictionaryWriteSchema } from './write';
import { z } from 'zod';
export function toDictionaryResponse(input: unknown, regionInput: unknown): DictionaryResponse {
	const value = dictionaryWriteSchema.parse(input);
	if (value.identity.state !== 'ACCEPTED') throw new Error('Dictionary entry is not accepted');
	value.senses = value.senses.filter((s) => s.state === 'ACCEPTED');
	const regions = new Map(
		z
			.array(regionSchema)
			.parse(regionInput)
			.map((r) => [r.id, r]),
	);
	const resolveRegion = (regionId: string) => {
		const region = regions.get(regionId);
		if (!region) throw new Error('Missing region reference');
		return region;
	};
	return dictionaryResponseSchema.parse({
		id: value.identity.id,
		lemma: value.identity.lemma,
		partOfSpeech: value.identity.partOfSpeech,
		senses: [...value.senses]
			.sort((a, b) => a.displayOrder - b.displayOrder)
			.map((s) => ({
				id: s.id,
				englishTranslations: s.englishTranslations,
				lexicalProperties: s.lexicalProperties,
				usage: s.usage.map((u) => ({
					geographicScope: u.geographicScope,
					regions: u.regionIds.map(resolveRegion),
					registers: u.registers,
					slang: u.slang,
				})),
				comparisons: s.comparisons.map((c) => ({
					englishWord: c.englishWord,
					cognate: c.cognate,
					falseFriend: c.falseFriend,
				})),
			})),
		forms: value.forms
			.filter((f) => value.analyses.some((a) => a.formId === f.id))
			.map((f) => ({
				formId: f.id,
				spelling: f.spelling,
				analyses: value.analyses
					.filter((a) => a.formId === f.id)
					.map((a) => ({ id: a.id, grammar: a.grammar, varietyIds: a.varietyIds })),
			})),
		variants: value.variants
			.filter((v) => v.state === 'ACCEPTED')
			.map((v) => ({
				id: v.id,
				formId: v.formId,
				spelling: value.forms.find((f) => f.id === v.formId)!.spelling,
				targetAnalysisId: v.targetAnalysisId,
				targetFormationId: v.targetFormationId,
				senseIds: v.senseIds,
			})),
		formations: value.formations
			.filter((f) => f.state === 'ACCEPTED')
			.map((f) => ({
				id: f.id,
				formId: f.formId,
				spelling: value.forms.find((w) => w.id === f.formId)!.spelling,
				grammar: f.grammar,
				senseIds: f.senseIds,
			})),
	});
}
