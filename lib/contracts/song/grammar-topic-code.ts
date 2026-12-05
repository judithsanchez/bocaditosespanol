import { GRAMMAR_TOPIC_CODES } from '../topics/grammar-topic-codes';
import { z } from 'zod';
export const grammarTopicCodeSchema = z.enum(GRAMMAR_TOPIC_CODES);
export type GrammarTopicCode = z.infer<typeof grammarTopicCodeSchema>;
