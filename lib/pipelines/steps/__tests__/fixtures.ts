import {AddContentRequest, ContentType, SongContent} from '@/lib/types/content';
import {ISentence} from '@/lib/types/sentence';
import {TokenType, WordToken, PunctuationToken} from '@/lib/types/token';
import {PartOfSpeech} from '@/lib/types/partsOfSpeech';
import {ProcessingStage} from '@/lib/types/processing';

// Invented examples only: no recordings, lyrics or saved application data.
const word = (content: string, partOfSpeech: PartOfSpeech, english: string): WordToken => ({
	tokenId: `token-${content}`, content, normalizedToken: content, tokenType: TokenType.Word,
	isSlang: false, isCognate: false, isFalseCognate: false, lastUpdated: 100,
	processingState: {stage: ProcessingStage.ENRICHED, startedAt: 10, completedAt: 100},
	senses: [{senseId: `sense-${content}`, tokenId: `token-${content}`, partOfSpeech,
		translations: {english: [english]}, hasSpecialChar: false, lastUpdated: 100}],
});
const punctuation: PunctuationToken = {
	tokenId: 'token-period', content: '.', tokenType: TokenType.PunctuationSign,
	processingState: {stage: ProcessingStage.TOKENIZED, startedAt: 10},
};
const sentences: ISentence[] = [
	{sentenceId: 'sentence-1', content: 'Otro objeto.', tokenIds: ['token-otro', 'token-objeto', 'token-period'],
		translations: {english: {literal: 'Another object.', contextual: 'Another object.'}},
		processingState: {stage: ProcessingStage.ENRICHED, startedAt: 10, completedAt: 100},
		processedTokens: [word('otro', PartOfSpeech.Adjective, 'other'), word('objeto', PartOfSpeech.Noun, 'object'), punctuation]},
	{sentenceId: 'sentence-2', content: 'Una caja.', tokenIds: ['token-una', 'token-caja', 'token-period'],
		translations: {english: {literal: 'A box.', contextual: 'A box.'}},
		processingState: {stage: ProcessingStage.ENRICHED, startedAt: 10, completedAt: 100},
		processedTokens: [word('una', PartOfSpeech.Article, 'a'), word('caja', PartOfSpeech.Noun, 'box'), punctuation]},
];
export const syntheticInput: AddContentRequest = {
	contentType: ContentType.SONG, title: 'Synthetic example', content: 'Otro objeto. Una caja.',
	language: {main: 'es', variant: []}, contributors: {main: 'Test author'},
	genre: [], source: 'synthetic', interpreter: 'Test performer',
};
export const syntheticContent: SongContent = {
	...syntheticInput, contentId: 'synthetic-content', createdAt: 10, updatedAt: 100,
	metadata: {type: ContentType.SONG, interpreter: 'Test performer'},
	processedSentences: sentences, sentencesIds: sentences.map(s => s.sentenceId),
};
