import { grammarAggregateSchema } from './grammar-aggregate';
import { GrammarSummary, grammarSummarySchema } from './grammar-summary';
export function toGrammarSummary(input: unknown): GrammarSummary | null {
	if (input === null) return null; // No completed profile yet.
	const result = grammarAggregateSchema.parse(input);
	const ready = result.topics.filter((row) => row.state === 'READY');
	if (!ready.length) return null;
	return grammarSummarySchema.parse({
		countingPolicy: result.countingPolicy,
		countedWordCount: result.countedWordCount,
		topics: ready.map((row) => ({
			topicCode: row.topicCode,
			occurrenceCount: row.occurrenceCount!,
			occurrencesPer100Words:
				result.countedWordCount === 0
					? null
					: (100 * row.occurrenceCount!) / result.countedWordCount,
		})),
	});
}
