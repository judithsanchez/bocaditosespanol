import { randomUUID } from 'node:crypto';
import { usageEventSchema } from '../contracts/ai/usage-event';
import { learnerTranslationRequestSchema } from '../contracts/api/learner-activity';
import { userTranslationResultSchema } from '../contracts/translation/user-result';
import { learnerDatabase } from './database';
import { learnerSource } from './source';
import { reserveTranslation, settleTranslation } from './budget';
import { executeUserTranslation } from '../translation/translate-user';
export async function learnerTranslation(value: unknown) {
	if (process.env.LEARNER_TRANSLATION_ENABLED !== 'true') throw Error('TRANSLATION_DISABLED');
	if (!process.env.ANTHROPIC_API_KEY || !process.env.TRANSLATION_PROMPT?.trim())
		throw Error('TRANSLATION_NOT_CONFIGURED');
	const request = learnerTranslationRequestSchema.parse(value),
		db = learnerDatabase();
	const activity = await learnerSource(db, request.songId, false);
	if (activity.sourceKey !== request.sourceKey) throw Error('SOURCE_CHANGED');
	const input = {
		sentences: activity.sentences.map((s) => ({ sentenceId: s.sentenceId, text: s.content })),
		context: { previousSentence: null, nextSentence: null },
		targetLanguage: 'en',
	};
	if (Buffer.byteLength(JSON.stringify(input)) > 60000) throw Error('TRANSLATION_TOO_LARGE');
	const reservation = await reserveTranslation(db, request.requestId);
	const ledger = {
		stamp: () => ({ eventId: randomUUID(), at: new Date().toISOString() }),
		append: async (value: unknown) => {
			const event = usageEventSchema.parse(value);
			// Numeric accounting only. Never log lyrics, prompts, errors or responses.
			if (event.type === 'finished') await settleTranslation(db, reservation, event.estimatedUsd);
		},
	};
	const result = await executeUserTranslation(input, { ledger });
	return userTranslationResultSchema.parse({
		audience: 'USER',
		execution: 'API',
		songId: request.songId,
		requestId: request.requestId,
		targetLanguage: 'en',
		displayScope: 'WHOLE_SONG',
		...result,
	});
}
