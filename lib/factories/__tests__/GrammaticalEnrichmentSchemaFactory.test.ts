import {PartOfSpeechSchemaFactory} from '../GrammaticalEnrichmentSchemaFactory';

describe('legacy noun/adjective response schemas', () => {
	it('keeps the default noun fields after repairing the incompatible discriminant type', () => {
		const info = PartOfSpeechSchemaFactory.createNounSchema().items.properties.grammaticalInfo;
		expect(Object.keys(info.properties)).toEqual(['gender', 'number', 'isProperNoun', 'diminutive']);
		expect(info.required).toEqual(Object.keys(info.properties));
	});
	it('keeps adjective fields separate from noun fields', () => {
		const info = PartOfSpeechSchemaFactory.createAdjectiveSchema().items.properties.grammaticalInfo;
		expect(Object.keys(info.properties)).toEqual(['gender', 'number', 'isPastParticiple']);
	});
	it('includes only enabled fields for a custom selection', () => {
		const info = PartOfSpeechSchemaFactory.createNounSchema({gender: true, number: false}).items.properties.grammaticalInfo;
		expect(Object.keys(info.properties)).toEqual(['gender']);
		expect(info.required).toEqual(['gender']);
	});
});
