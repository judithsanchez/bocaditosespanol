import { count } from '../shared/count';
import { id } from '../shared/id';
import { z } from 'zod';
export const wordSpan = {
	occurrenceId: id,
	sentenceId: id,
	surface: z.string().min(1),
	start: count,
	end: count,
};
