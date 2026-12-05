import { grammarAggregateSchema } from '../song/grammar-aggregate';
import { catalogueFilterSchema } from './catalogue-filter';
import { matchesTopics } from './matches-topics';
export function matchesCatalogueFilter(filterInput: unknown, aggregateInput: unknown): boolean {
	const filter = catalogueFilterSchema.parse(filterInput);
	if (aggregateInput === null) return false;
	const aggregate = grammarAggregateSchema.parse(aggregateInput);
	return matchesTopics(
		filter,
		new Set(
			aggregate.topics
				.filter((t) => t.state === 'READY' && t.occurrenceCount! > 0)
				.map((t) => t.topicCode),
		),
	);
}
