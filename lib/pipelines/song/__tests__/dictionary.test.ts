import { DictionaryIndex } from '../DictionaryIndex';
import { prepareSource } from '../source';
import { entry, source, sourceInput, uuid, metadata } from './fixtures';

describe('accepted dictionary lookup and work planning', () => {
	test('normalizes case/composition but preserves accent distinctions', () => {
		const accented = entry('sé', 'VERB');
		const index = new DictionaryIndex([accented], 'v1');
		expect(index.lookup('SE\u0301').entryIds).toEqual([accented.identity.id]);
		expect(index.lookup('se').entryIds).toEqual([]);
	});
	test('retains multiple candidate entries for the same form', () => {
		const ir = entry('ir', 'VERB', 'fui'),
			ser = entry('ser', 'VERB', 'fui');
		ser.forms[0].id = ir.forms[0].id;
		ser.analyses[0].formId = ir.forms[0].id;
		const index = new DictionaryIndex([ir, ser], 'v1');
		expect(index.lookup('fui').entryIds).toHaveLength(2);
		expect(index.lookup('fui').analysisIds).toHaveLength(2);
	});
	test.each(['CANDIDATE', 'REJECTED', 'ACCEPTED'] as const)(
		'only accepted variants resolve (%s)',
		(state) => {
			const casa = entry('casa', 'NOUN', 'casa'),
				formId = uuid();
			casa.forms.push({ id: formId, language: 'es', spelling: 'casaa' });
			casa.variants.push({
				id: uuid(),
				formId,
				entryId: casa.identity.id,
				targetAnalysisId: casa.analyses[0].id,
				targetFormationId: null,
				kind: 'ORTHOGRAPHIC',
				state,
				senseIds: [],
				evidenceIds: [uuid()],
			});
			expect(new DictionaryIndex([casa], 'v1').lookup('casaa').entryIds).toHaveLength(
				state === 'ACCEPTED' ? 1 : 0,
			);
		},
	);
	test('never resolves a truncated/elided form by stripping its mark', () => {
		const index = new DictionaryIndex([entry('sala'), entry('pa'), entry('el')], 'v1');
		const plan = index.plan(source("sala- pa' 'el").occurrences);
		expect(plan.dictionary).toEqual([]);
		expect(plan.unresolved.map((o) => o.surface)).toEqual(['sala-', "pa'", "'el"]);
	});
	test('excludes reviewed foreign/vocal occurrences even when matching Spanish entries exist', () => {
		const index = new DictionaryIndex([entry('One'), entry('wuh'), entry('sí')], 'v1');
		const prepared = prepareSource({
			...sourceInput('One. (wuh) (sí).'),
			displayOnlySpans: [
				{ start: 0, end: 3, reason: 'FOREIGN_LANGUAGE' },
				{ start: 5, end: 10, reason: 'VOCALIZATION' },
			],
		});
		const plan = index.plan(prepared.occurrences);
		expect(plan.dictionary.map((d) => d.identity.lemma)).toEqual(['sí']);
		expect(plan.unresolved).toEqual([]);
		expect(plan.resolutions.map((r) => r.state)).toEqual([
			'UNSUPPORTED',
			'UNSUPPORTED',
			'SUPPORTED',
		]);
	});
	test('deduplicates missing forms and retryable entry work without discarding occurrences', () => {
		const casa = entry('casa');
		const plan = new DictionaryIndex([casa], 'v1').plan(source().occurrences);
		expect(plan.lexical).toHaveLength(1);
		expect(plan.morphology).toEqual([casa.identity.id]);
		expect(plan.unresolved.find((o) => o.surface === 'azul')!.occurrenceIds).toHaveLength(2);
	});
	test('does not keep retrying completed unsupported enrichment', () => {
		const casa = entry('casa');
		casa.enrichment = casa.enrichment.map((e) => ({
			...e,
			state: 'UNSUPPORTED',
			completedAt: metadata.analyzedAt,
			evidenceIds: [uuid()],
		}));
		const plan = new DictionaryIndex([casa], 'v1').plan(source().occurrences);
		expect(plan.lexical).toEqual([]);
		expect(plan.morphology).toEqual([]);
	});
	test('isolates stored records from caller mutation', () => {
		const casa = entry('casa'),
			index = new DictionaryIndex([casa], 'v1');
		casa.senses[0].englishTranslations[0] = 'changed';
		const snapshot = index.snapshot([casa.identity.id]);
		snapshot[0].senses[0].englishTranslations[0] = 'changed again';
		expect(index.snapshot([casa.identity.id])[0].senses[0].englishTranslations).toEqual([
			'synthetic supported meaning',
		]);
	});
	test('rejects malformed/duplicate snapshots rather than assuming an empty dictionary', () => {
		const casa = entry('casa', 'NOUN', 'casa');
		for (const input of [null, [casa, casa], [{ ...casa, morphology: null }]]) {
			expect(() => new DictionaryIndex(input, 'v1')).toThrow('INVALID_DICTIONARY');
		}
	});
});
