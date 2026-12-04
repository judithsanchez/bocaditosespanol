// Transient source evidence, separate from accepted dictionary write contracts.
import {z} from 'zod';
import {partOfSpeechSchema} from './domain';
const text = z.string().min(1).max(8000);
const referenceSchema = z.object({kind: z.enum(['FORM_OF','ALT_OF']), word: text, extra: text.nullable(), lookupAllowed: z.boolean()}).strict();
export const dictionaryEvidenceEntrySchema = z.object({
	key: text, word: text, nativePos: text, partOfSpeech: partOfSpeechSchema.nullable(), etymologyNumber: text.nullable(),
	senses: z.array(z.object({key: text, sourceSenseIds: z.array(text), kind: z.enum(['LEXICAL_GLOSS','FORM_REFERENCE','NO_GLOSS']),
		englishGlosses: z.array(text), tags: z.array(text), rawTags: z.array(text), topics: z.array(text), references: z.array(referenceSchema)}).strict()),
	forms: z.array(z.object({form: text, tags: z.array(text), rawTags: z.array(text)}).strict()),
}).strict();
export const dictionaryEvidenceLookupSchema = z.object({
	word: text, state: z.enum(['FOUND','PARTIAL','NOT_FOUND','FAILED','SKIPPED']),
	reason: z.enum(['UNSUPPORTED_LOOKUP','NOT_IN_SAMPLE','SOURCE_UNAVAILABLE','INVALID_RECORDS','NO_SPANISH_RECORDS']).nullable(),
	entries: z.array(dictionaryEvidenceEntrySchema), invalidRecords: z.number().int().nonnegative(),
	provenance: z.object({url: z.string().url(), wiktionaryUrl: z.string().url(), retrievedAt: z.string().datetime(), sha256: z.string().regex(/^[a-f0-9]{64}$/).nullable()}).strict().nullable(),
}).strict();
export type DictionaryEvidenceLookup = z.infer<typeof dictionaryEvidenceLookupSchema>;
export type DictionaryEvidenceEntry = z.infer<typeof dictionaryEvidenceEntrySchema>;
export const dictionaryEvidenceSchema = z.object({
	mode: z.literal('SOURCE_EVIDENCE'), acceptedDictionaryWrites: z.literal(0), aiCalls: z.literal(0),
	adapterVersion: z.literal('kaikki-v1'), sourceKind: z.literal('DEPRECATED_POSTPROCESSED_WORD_SAMPLES'),
	attribution: z.object({source: z.literal('Kaikki / English Wiktionary'), licenseUrl: z.string().url(), changes: text}).strict(),
	seedWords: z.array(text), unqueriedSeedWords: z.array(text), lookups: z.array(dictionaryEvidenceLookupSchema),
	relations: z.array(z.object({fromWord: text, entryKey: text, senseKey: text, kind: z.enum(['FORM_OF','ALT_OF']), target: text,
		state: z.enum(['AVAILABLE','PARTIAL','NOT_FOUND','FAILED','NOT_FOLLOWED'])}).strict()),
	stats: z.object({requested: z.number().int().nonnegative(), reused: z.number().int().nonnegative(), found: z.number().int().nonnegative(),
		partial: z.number().int().nonnegative(), notFound: z.number().int().nonnegative(), failed: z.number().int().nonnegative(), skipped: z.number().int().nonnegative(),
		entries: z.number().int().nonnegative(), lexicalSenses: z.number().int().nonnegative(), referenceSenses: z.number().int().nonnegative(), unsupportedPos: z.number().int().nonnegative()}).strict(),
}).strict();
export type DictionaryEvidence = z.infer<typeof dictionaryEvidenceSchema>;
