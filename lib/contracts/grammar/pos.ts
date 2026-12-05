import { partOfSpeechSchema } from './part-of-speech';
import { z } from 'zod';
export const pos = <T extends z.infer<typeof partOfSpeechSchema>>(value: T) => z.literal(value);
