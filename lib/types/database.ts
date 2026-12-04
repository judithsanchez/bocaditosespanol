import {
	WordToken,
	PunctuationToken,
	EmojiToken,
} from '@/lib/types/token';
import {
	ContentType,
	SongContent,
	BookExcerptContent,
	VideoTranscriptContent,
	// ProcessedContent, // Base type, specific ones are better here
} from '@/lib/types/content';

export interface TokenStorage {
	words: Record<string, WordToken>; // Changed from IWord
	punctuationSigns: Record<string, PunctuationToken>; // Changed from IPunctuationSign
	emojis: Record<string, EmojiToken>; // Changed from IEmoji
}

export interface TextEntriesStorage {
	[ContentType.SONG]?: SongContent[]; // Changed from ISong
	[ContentType.BOOK_EXCERPT]?: BookExcerptContent[]; // Changed from IBookExcerpt
	[ContentType.VIDEO_TRANSCRIPT]?: VideoTranscriptContent[]; // Changed from IVideoTranscript
}
