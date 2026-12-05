import { articleTypeFeatureSchema } from './features/article-type';
import { nominal } from './nominal';
import { pos } from './pos';
import { z } from 'zod';
export const articleGrammarSchema = z
	.object({ partOfSpeech: pos('ARTICLE'), ...nominal, articleType: articleTypeFeatureSchema })
	.strict();
export type ArticleGrammar = z.infer<typeof articleGrammarSchema>;
