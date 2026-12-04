/** Temporary contracts for unreplaced AI enrichers. No legacy coordinator remains.
 * Delete with those enrichers when the new provider adapters replace their behavior.
 */
import type {AddContentRequest, ContentType, ProcessedContent, ContentMetadata} from './content';
import type {ISentence} from './sentence';
import type {Token, WordToken, PunctuationToken, EmojiToken} from './token';

export interface PipelineStep<T> {process(input: T): Promise<T>}
export interface ContentProcessingContext {
	input: AddContentRequest;
	sentences: {formatted: ISentence[]; deduplicated: ISentence[]; enriched: ISentence[]};
	tokens: {words: WordToken[]; punctuationSigns: PunctuationToken[]; emojis: EmojiToken[];
		deduplicated: Token[]; enriched: Token[]};
	content?: ProcessedContent & {metadata: ContentMetadata};
	contentType?: ContentType;
}
