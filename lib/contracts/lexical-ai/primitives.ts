import { z } from 'zod/v4';
import { partOfSpeechSchema } from '../grammar/part-of-speech';
import { aiCommonnessEstimateSchema } from '../vocabulary/ai-commonness';
import { aiVocabularyLevelEstimateSchema } from '../vocabulary/ai-level';
export const lexicalText = z.string().min(1).max(500);
export const lexicalPosSchema = z.enum(partOfSpeechSchema.options);
export const commonnessEstimateSchema = z.enum(aiCommonnessEstimateSchema.options);
export const learnerEstimateSchema = z.enum(aiVocabularyLevelEstimateSchema.options);
export const nameKindSchema = z.enum(['GIVEN_NAME', 'SURNAME', 'PLACE', 'OTHER', 'UNKNOWN']);
