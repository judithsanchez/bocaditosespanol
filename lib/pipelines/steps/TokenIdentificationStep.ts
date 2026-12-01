import {PipelineStep} from '../Pipeline';
import {ContentProcessingContext} from '../ContentProcessingPipeline';
import {Logger} from '../../utils/index';
import {WriteDatabaseService} from '../../services/WriteDatabaseService';
import {TokenFactory} from '../../factories/TokenFactory';
import {ISentence} from '@/lib/types/sentence';
import {
	EmojiToken,
	// IEmoji, // Removed
	// IPunctuationSign, // Removed
	// IWord, // Removed
	PunctuationToken,
	Token, // This is now EmojiToken | PunctuationToken | InitialWordToken | WordToken
	TokenType,
	WordToken,
	// InitialWordToken might also need to be imported if used explicitly, but Token union covers it.
} from '@/lib/types/token';

export class TokenIdentificationStep
	implements PipelineStep<ContentProcessingContext>
{
	private readonly logger = new Logger('TokenIdentificationStep');
	private readonly db: Pick<WriteDatabaseService, 'filterExistingTokens'>;

	constructor(db: Pick<WriteDatabaseService, 'filterExistingTokens'>) {
		this.db = db;
	}

	async process(
		context: ContentProcessingContext,
	): Promise<ContentProcessingContext> {
		this.logger.start('process');

		// Tokenize each distinct sentence once and use the same tokens for links and lookup.
		const tokensByContent = new Map<string, Token[]>();
		const processedSentences = context.sentences.formatted.map(sentence => {
			let tokens = tokensByContent.get(sentence.content);
			if (!tokens) {
				tokens = this.tokenizeSentence(sentence.content);
				tokensByContent.set(sentence.content, tokens);
			}
			return {...sentence, tokenIds: tokens.map(token => token.tokenId)};
		});
		context.sentences.formatted = processedSentences;

		context.sentences.deduplicated = this.updateDedupedSentences(
			context.sentences.deduplicated,
			processedSentences,
		);

		const allTokens = Array.from(tokensByContent.values()).flat();
		context.tokens.deduplicated = this.deduplicateTokens(allTokens);

		const {newTokens} = await this.db.filterExistingTokens(
			context.tokens.deduplicated,
		);
		this.categorizeTokens(context, newTokens);

		this.logger.end('process');
		return context;
	}

	private tokenizeSentence(content: string): Token[] {
		const tokens = TokenFactory.splitIntoTokens(content);
		return tokens.map(token => TokenFactory.createToken(token));
	}
	private categorizeTokens(
		context: ContentProcessingContext,
		tokens: Token[],
	): void {
		context.tokens.words = tokens.filter(
			(token): token is WordToken => token.tokenType === TokenType.Word,
		); // No need to cast to IWord[], WordToken is the correct new type

		context.tokens.punctuationSigns = tokens.filter(
			(token): token is PunctuationToken =>
				token.tokenType === TokenType.PunctuationSign,
		); // No need to cast to IPunctuationSign[], PunctuationToken is correct

		context.tokens.emojis = tokens.filter(
			(token): token is EmojiToken => token.tokenType === TokenType.Emoji,
		); // No need to cast to IEmoji[], EmojiToken is correct
	}
	private deduplicateTokens(tokens: Token[]): Token[] {
		const uniqueTokens = new Map<string, Token>();
		tokens.forEach(token => {
			if (!uniqueTokens.has(token.tokenId)) {
				uniqueTokens.set(token.tokenId, token);
			}
		});
		return Array.from(uniqueTokens.values());
	}

	private updateDedupedSentences(
		dedupedSentences: ISentence[],
		processedSentences: ISentence[],
	): ISentence[] {
		const byContent = new Map(processedSentences.map(sentence => [sentence.content, sentence]));
		return dedupedSentences.map(dedupedSentence => {
			const matchingSentence = byContent.get(dedupedSentence.content);
			return matchingSentence
				? {...dedupedSentence, tokenIds: matchingSentence.tokenIds}
				: dedupedSentence;
		});
	}
}
