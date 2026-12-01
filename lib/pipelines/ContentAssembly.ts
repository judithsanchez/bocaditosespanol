import {ContentType, type ContentMetadata, type ProcessedContent} from '../types/content';
import type {ContentProcessingContext} from './ContentProcessingPipeline';

/** Assemble the returned content independently of scheduling and storage. */
export function assembleContent(context: ContentProcessingContext): ProcessedContent & {metadata: ContentMetadata} {
	const input = context.input;
	const slug = (text: string) => text.toLowerCase().replace(/\s+/g, '-');
	let metadata: ContentMetadata;
	let prefix: string;
	switch (input.contentType) {
		case ContentType.SONG:
			prefix = 'song';
			metadata = {type: input.contentType, interpreter: input.interpreter, youtube: input.youtube};
			break;
		case ContentType.BOOK_EXCERPT:
			prefix = 'book';
			metadata = {type: input.contentType, isbn: input.isbn, pages: input.pages};
			break;
		case ContentType.VIDEO_TRANSCRIPT:
			prefix = 'video';
			metadata = {type: input.contentType, duration: input.duration};
	}
	const now = Date.now();
	return {
		contentId: `${prefix}-${slug(input.title)}-${slug(input.contributors.main)}`,
		contentType: input.contentType, title: input.title, content: input.content,
		language: input.language, contributors: input.contributors,
		genre: input.genre, source: input.source, createdAt: now, updatedAt: now,
		processedSentences: context.sentences.enriched,
		sentencesIds: context.sentences.formatted.map(s => s.sentenceId), metadata,
	};
}
