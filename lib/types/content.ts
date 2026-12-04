import {z} from 'zod';
import {ISentence, sentenceSchema} from './sentence'; // Ensure sentenceSchema is imported if used by new types

export interface RawContent {
	contentId: string;
	title: string;
	content: string;
	language: {
		main: string;
		variant?: string[];
	};
	contributors: {
		main: string;
		collaborators?: string[];
	};
	createdAt: number;
	genre: string[];
	source: string;
	contentType: ContentType; // Added contentType to RawContent
}

export interface ProcessedContent extends RawContent {
	processedSentences: ISentence[]; // No longer optional
	sentencesIds: string[];
	updatedAt: number;
}

export interface BaseMetadata {
	type: ContentType;
}

export interface SongMetadata extends BaseMetadata {
	type: ContentType.SONG;
	interpreter: string;
	youtube?: string;
}

export interface BookMetadata extends BaseMetadata {
	type: ContentType.BOOK_EXCERPT;
	isbn?: string;
	pages?: {
		start: number;
		end: number;
	};
}

export interface VideoMetadata extends BaseMetadata {
	type: ContentType.VIDEO_TRANSCRIPT;
	duration?: number;
}

export type ContentMetadata = SongMetadata | BookMetadata | VideoMetadata;


export enum ContentType {
	SONG = 'song',
	BOOK_EXCERPT = 'book_excerpt',
	VIDEO_TRANSCRIPT = 'video_transcript',
}

export const rawContentSchema = z.object({
	contentId: z.string(),
	title: z.string(),
	content: z.string(),
	language: z.object({
		main: z.string(),
		variant: z.array(z.string()).optional(),
	}),
	contributors: z.object({
		main: z.string(),
		collaborators: z.array(z.string()).optional(),
	}),
	createdAt: z.number(),
	genre: z.array(z.string()),
	source: z.string(),
	contentType: z.nativeEnum(ContentType),
});

export const songMetadataSchema = z.object({
	type: z.literal(ContentType.SONG),
	interpreter: z.string(),
	youtube: z.string().optional(),
});

export const bookMetadataSchema = z.object({
	type: z.literal(ContentType.BOOK_EXCERPT),
	isbn: z.string().optional(),
	pages: z
		.object({
			start: z.number(),
			end: z.number(),
		})
		.optional(),
});

export const videoMetadataSchema = z.object({
	type: z.literal(ContentType.VIDEO_TRANSCRIPT),
	duration: z.number().optional(),
});

export const contentMetadataSchema = z.discriminatedUnion('type', [
	songMetadataSchema,
	bookMetadataSchema,
	videoMetadataSchema,
]);

export const processedContentSchema = rawContentSchema.extend({
	processedSentences: z.array(sentenceSchema), // Assuming sentenceSchema is the correct one for processed sentences
	sentencesIds: z.array(z.string()),
	updatedAt: z.number(),
});


export type SongContent = ProcessedContent & {metadata: SongMetadata};
export type BookExcerptContent = ProcessedContent & {metadata: BookMetadata};
export type VideoTranscriptContent = ProcessedContent & {
	metadata: VideoMetadata;
};

export type AnyProcessedContent =
	| SongContent
	| BookExcerptContent
	| VideoTranscriptContent;

const baseContentCreationSchema = z.object({
	title: z.string().min(1),
	genre: z.array(z.string()),
	language: z.object({
		main: z.string(),
		variant: z.array(z.string()),
	}),
	content: z.string().min(1),
	source: z.string().min(1),
	contributors: z.object({
		main: z.string().min(1),
		collaborators: z.array(z.string()).optional(),
	}),
});

const songCreationSchema = baseContentCreationSchema.extend({
	contentType: z.literal(ContentType.SONG),
	interpreter: z.string(),
	youtube: z.string().optional(),
});

const bookExcerptCreationSchema = baseContentCreationSchema.extend({
	contentType: z.literal(ContentType.BOOK_EXCERPT),
	isbn: z.string().optional(),
	pages: z
		.object({
			start: z.number(),
			end: z.number(),
		})
		.optional(),
});

const videoTranscriptCreationSchema = baseContentCreationSchema.extend({
	contentType: z.literal(ContentType.VIDEO_TRANSCRIPT),
	duration: z.number().optional(),
});

export const newContentRequestSchema = z.discriminatedUnion('contentType', [
	songCreationSchema,
	bookExcerptCreationSchema,
	videoTranscriptCreationSchema,
]);

export type AddContentRequest = z.infer<typeof newContentRequestSchema>;
