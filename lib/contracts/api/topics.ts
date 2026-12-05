import { z } from 'zod';
import { grammarTopicCodeSchema } from '../song/grammar-topic-code';
import { grammarCountingUnitSchema } from '../topics/grammar-counting-unit';
export const topicCatalogueSchema = z.array(
	z
		.object({
			code: grammarTopicCodeSchema,
			family: z.string(),
			label: z.string(),
			countingUnit: grammarCountingUnitSchema,
			requiresSemanticInterpretation: z.boolean(),
			predicate: z.string(),
		})
		.strict(),
);
