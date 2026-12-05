import { catalogueFilterSchema } from '../../contracts/preparation/catalogue-filter';
import { parse } from './errors';
import { validateTopicEvaluations } from './grammar';
import type { PreparedSource } from './source';

import { excerptPolicySchema } from '../../contracts/preparation/excerpt-policy';
export {
	excerptPolicySchema,
	type ExcerptPolicy,
} from '../../contracts/preparation/excerpt-policy';

export type SelectionResult =
	| { state: 'SELECTED'; sentenceIds: string[]; matchedTopicCodes: string[] }
	| { state: 'NEEDS_TOPIC_ANALYSIS'; topicCodes: string[] }
	| { state: 'NO_SUITABLE_EXCERPT' };

/** Prefer fewer complete sentences, then source order. No pedagogical level mapping. */
export function selectExcerpt(
	source: PreparedSource,
	focusInput: unknown,
	policyInput: unknown,
	evaluationInput: unknown,
): SelectionResult {
	const focus = parse(catalogueFilterSchema.nullable(), focusInput);
	const policy = parse(excerptPolicySchema, policyInput, 'INVALID_POLICY');
	const evaluations = validateTopicEvaluations(source, evaluationInput);
	const topics = new Map(evaluations.map((e) => [e.topicCode, e]));
	const requested = focus?.topicCodes ?? [];
	const pending = requested.filter((t) => topics.get(t)?.state !== 'READY');
	// Never claim no match when the required topic has not been evaluated.
	if (focus?.match === 'ALL' && pending.length)
		return { state: 'NEEDS_TOPIC_ANALYSIS', topicCodes: pending };
	const wordCounts = new Map<string, number>();
	for (const o of source.occurrences)
		wordCounts.set(o.sentenceId, (wordCounts.get(o.sentenceId) ?? 0) + 1);
	const prefixWords = [0];
	for (const sentence of source.sentences)
		prefixWords.push(
			prefixWords[prefixWords.length - 1] + (wordCounts.get(sentence.sentenceId) ?? 0),
		);
	for (let length = 1; length <= Math.min(source.sentences.length, policy.maxSentences); length++) {
		for (let start = 0; start + length <= source.sentences.length; start++) {
			const end = start + length - 1;
			const words = prefixWords[end + 1] - prefixWords[start];
			if (words > policy.maxWords) continue;
			// A lesson must always be a proper excerpt, even with permissive limits.
			if (!words || words >= source.fullSongWordCount) continue;
			const first = source.sentences[start],
				last = source.sentences[end];
			const matched = requested.filter(
				(topic) =>
					topics.get(topic)?.state === 'READY' &&
					topics.get(topic)!.matches.some((m) => m.start >= first.start && m.end <= last.end),
			);
			if (
				!focus ||
				(focus.match === 'ALL' ? matched.length === requested.length : matched.length > 0)
			) {
				return {
					state: 'SELECTED',
					sentenceIds: source.sentences.slice(start, end + 1).map((s) => s.sentenceId),
					matchedTopicCodes: matched,
				};
			}
		}
	}
	return pending.length
		? { state: 'NEEDS_TOPIC_ANALYSIS', topicCodes: pending }
		: { state: 'NO_SUITABLE_EXCERPT' };
}
