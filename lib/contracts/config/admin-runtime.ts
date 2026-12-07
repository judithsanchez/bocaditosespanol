import { z } from 'zod';
/** Server-only configuration. Environment is not a user authorization mechanism. */
export const adminRuntimeSchema = z.object({
	APP_ENV: z.enum(['dev', 'production']),
	APP_MODE: z.enum(['admin', 'learner']),
});
export type AdminRuntime = z.infer<typeof adminRuntimeSchema>;
