import {SensesEnrichmentStep} from '../SensesEnrichmentStep';
import {ContentProcessingContext} from '../../../types/legacyProcessing';
import {ContentType} from '@/lib/types/content';
import {WordToken, TokenType} from '@/lib/types/token';
import {ISense} from '@/lib/types/sense';
import {PartOfSpeech} from '@/lib/types/partsOfSpeech';
import {syntheticContent, syntheticInput} from './fixtures';
import {BatchProcessor} from '../../../utils/BatchProcessor';
import {GenericAIEnricher} from '../../../utils/GenericAIEnricher';
import {TokenAIEnrichmentFactory} from '../../../factories/TokenAIEnrichmentFactory';
import {TokenAIEnrichmentInstructionFactory} from '../../../factories/TokenAIEnrichmentInstructionFactory';
import {AIProviderFactory} from '../../../factories/AIProviderFactory';

jest.mock('../../../utils/BatchProcessor');
jest.mock('../../../utils/GenericAIEnricher');
jest.mock('../../../factories/TokenAIEnrichmentFactory');
jest.mock('../../../factories/TokenAIEnrichmentInstructionFactory');
jest.mock('../../../factories/AIProviderFactory');
jest.mock('../../../utils/Logger');

const mockGetProvider = jest.fn();
(AIProviderFactory.getInstance as jest.Mock).mockReturnValue({
	getProvider: mockGetProvider,
});

type SensesAIResponse = Array<
	Pick<WordToken, 'tokenId'> & {
		senses?: Omit<ISense, 'senseId' | 'lastUpdated'>[];
	}
>;

describe('SensesEnrichmentStep', () => {
	let enricherStep: SensesEnrichmentStep;
	let mockContext: ContentProcessingContext;
	let mockBatchProcessorProcess: jest.Mock;
	let mockEnricherEnrich: jest.Mock;
	let mockCreateSenseSchema: jest.Mock;
	let mockCreateSensesInstruction: jest.Mock;
	let mockWordsFromFixture: WordToken[];

	afterEach(() => jest.restoreAllMocks());

	beforeEach(() => {
		jest.clearAllMocks();

		mockBatchProcessorProcess = jest.fn();
		(BatchProcessor as jest.Mock).mockImplementation(() => ({
			process: mockBatchProcessorProcess,
		}));

		mockEnricherEnrich = jest.fn();
		(GenericAIEnricher as jest.Mock).mockImplementation(() => ({
			enrich: mockEnricherEnrich,
		}));

		mockCreateSenseSchema = jest
			.fn()
			.mockReturnValue({type: 'object', properties: {}});
		(TokenAIEnrichmentFactory.createSenseSchema as jest.Mock) =
			mockCreateSenseSchema;

		mockCreateSensesInstruction = jest
			.fn()
			.mockReturnValue('Test Senses Instruction');
		(TokenAIEnrichmentInstructionFactory.createSensesInstruction as jest.Mock) =
			mockCreateSensesInstruction;

		enricherStep = new SensesEnrichmentStep();

		mockWordsFromFixture = (syntheticContent.processedSentences ?? [])
			.flatMap(s => s?.processedTokens ?? [])
			.filter(t => t?.tokenType === TokenType.Word) as WordToken[];

		mockWordsFromFixture = mockWordsFromFixture.map((word, index) => ({
			...word,
			tokenId: word.tokenId || `fixture-word-${index}`,
		}));

		mockContext = {
			input: structuredClone(syntheticInput),
			contentType: ContentType.SONG,
			sentences: {
				formatted: [],
				deduplicated: [],
				enriched: (syntheticContent.processedSentences as any) || [],
			},
			tokens: {
				words: mockWordsFromFixture.slice(0, 2),
				punctuationSigns: [],
				emojis: [],
				deduplicated: [],
				enriched: [],
			},
		};
	});

	it('should enrich tokens with senses', async () => {
		const tokensWithSenses: SensesAIResponse = [
			{
				tokenId: mockContext.tokens.words[0].tokenId,
				senses: [
					{
						tokenId: mockContext.tokens.words[0].tokenId,
						partOfSpeech: PartOfSpeech.Adjective,
						translations: {english: ['other', 'another']},
						grammaticalInfo: {
							type: PartOfSpeech.Adjective,
							gender: '',
							number: '',
						},
						hasSpecialChar: false,
					},
				],
			},
			{
				tokenId: mockContext.tokens.words[1].tokenId,
				senses: [
					{
						tokenId: mockContext.tokens.words[1].tokenId,
						partOfSpeech: PartOfSpeech.Noun,
						translations: {english: ['object']},
						grammaticalInfo: {type: PartOfSpeech.Noun, gender: '', number: ''},
						hasSpecialChar: false,
					},
				],
			},
		];

		mockBatchProcessorProcess.mockImplementation(
			async ({processingFn, items}) => {
				mockEnricherEnrich.mockResolvedValue(tokensWithSenses);
				return processingFn(items);
			},
		);

		const fixedTimestamp = 1234567890123;
		jest.spyOn(Date, 'now').mockImplementation(() => fixedTimestamp);

		const resultContext = await enricherStep.process(mockContext);

		expect(mockCreateSenseSchema).toHaveBeenCalledTimes(1);
		expect(mockCreateSensesInstruction).toHaveBeenCalledTimes(1);
		expect(mockBatchProcessorProcess).toHaveBeenCalledTimes(1);
		expect(mockEnricherEnrich).toHaveBeenCalledTimes(1);

		expect(resultContext.tokens.enriched.length).toBe(
			mockContext.tokens.words.length,
		);

		const firstResultToken = resultContext.tokens.enriched[0] as WordToken;
		const secondResultToken = resultContext.tokens.enriched[1] as WordToken;

		expect(firstResultToken.tokenId).toBe(mockContext.tokens.words[0].tokenId);
		expect(firstResultToken.senses).toBeDefined();
		expect(firstResultToken.senses?.length).toBe(1);
		expect(firstResultToken.senses?.[0].partOfSpeech).toBe(
			PartOfSpeech.Adjective,
		);
		expect(firstResultToken.senses?.[0].translations.english).toEqual([
			'other',
			'another',
		]);
		expect(firstResultToken.senses[0].senseId).toMatch(/^sense-[0-9a-f-]{36}$/);
		expect(firstResultToken.senses?.[0].lastUpdated).toBe(fixedTimestamp);
		expect(firstResultToken.lastUpdated).toBe(fixedTimestamp);
		expect(firstResultToken.content).toBe(mockContext.tokens.words[0].content);

		expect(secondResultToken.tokenId).toBe(mockContext.tokens.words[1].tokenId);
		expect(secondResultToken.senses).toBeDefined();
		expect(secondResultToken.senses?.length).toBe(1);
		expect(secondResultToken.senses?.[0].partOfSpeech).toBe(PartOfSpeech.Noun);
		expect(secondResultToken.senses?.[0].translations.english).toEqual([
			'object',
		]);
		expect(secondResultToken.senses[0].senseId).toMatch(/^sense-[0-9a-f-]{36}$/);
		expect(secondResultToken.senses?.[0].lastUpdated).toBe(fixedTimestamp);
		expect(secondResultToken.lastUpdated).toBe(fixedTimestamp);

	});

	it('should return original token if AI enrichment fails or returns no senses', async () => {
		const tokensWithMissingSenses: SensesAIResponse = [
			{
				tokenId: mockContext.tokens.words[0].tokenId,
			},
			{
				tokenId: mockContext.tokens.words[1].tokenId,
				senses: [
					{
						tokenId: mockContext.tokens.words[1].tokenId,
						partOfSpeech: PartOfSpeech.Noun,
						translations: {english: ['object']},
						grammaticalInfo: {type: PartOfSpeech.Noun, gender: '', number: ''},
						hasSpecialChar: false,
					},
				],
			},
		];

		mockBatchProcessorProcess.mockImplementation(
			async ({processingFn, items}) => {
				mockEnricherEnrich.mockResolvedValue(tokensWithMissingSenses);
				return processingFn(items);
			},
		);

		const resultContext = await enricherStep.process(mockContext);

		const firstResultToken = resultContext.tokens.enriched[0] as WordToken;
		const secondResultToken = resultContext.tokens.enriched[1] as WordToken;

		expect(firstResultToken.senses).toEqual(mockContext.tokens.words[0].senses);
		expect(firstResultToken.lastUpdated).toEqual(
			mockContext.tokens.words[0].lastUpdated,
		);

		expect(secondResultToken.senses).toBeDefined();
		expect(secondResultToken.senses?.length).toBe(1);
		expect(secondResultToken.senses?.[0].partOfSpeech).toBe(PartOfSpeech.Noun);
		expect(secondResultToken.lastUpdated).not.toBe(
			mockContext.tokens.words[1].lastUpdated,
		);
	});

	it('assigns distinct IDs to same-POS senses in one clock tick and preserves supplied IDs', async () => {
		jest.spyOn(Date, 'now').mockReturnValue(1000);
		const tokenId = mockContext.tokens.words[0].tokenId;
		const sense = {tokenId, partOfSpeech: PartOfSpeech.Noun,
			translations: {english: ['object']}, hasSpecialChar: false};
		mockEnricherEnrich.mockResolvedValue([{tokenId, senses: [
			{...sense, senseId: 'accepted-sense'}, sense,
			{...sense, translations: {english: ['purpose']}},
		]}]);
		mockBatchProcessorProcess.mockImplementation(({processingFn, items}) => processingFn(items));
		const result = await enricherStep.process(mockContext);
		const word = result.tokens.enriched[0] as WordToken;
		expect(word.senses.map(s => s.senseId)[0]).toBe('accepted-sense');
		expect(new Set(word.senses.map(s => s.senseId)).size).toBe(3);
		expect(word.senses.map(s => s.lastUpdated)).toEqual([1000, 1000, 1000]);
		expect(word.processingState.error).toBeUndefined();
	});

	it('should throw an error if contentType is missing in the context', async () => {
		const contextWithoutType: ContentProcessingContext = {
			...mockContext,
			contentType: undefined,
		};

		await expect(enricherStep.process(contextWithoutType)).rejects.toThrow(
			'ContentType is missing in the processing context. SensesEnrichmentStep cannot proceed.',
		);

		expect(mockBatchProcessorProcess).not.toHaveBeenCalled();
	});
});
