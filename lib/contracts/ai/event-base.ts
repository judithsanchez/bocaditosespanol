import { z } from 'zod';
import { timestamp } from './timestamp';
export const eventBase = { eventId: z.string().uuid(), at: timestamp };
