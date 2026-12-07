import { z } from 'zod/v4';

// Player and reading choices, remembered in this browser across songs and visits.
const key = 'bocaditos:preferences:1';
const preferencesSchema = z.object({
	video: z.boolean().default(true),
	loop: z.boolean().default(false),
	slow: z.boolean().default(false),
	view: z.enum(['none', 'translation', 'literal', 'context']).default('none'),
});
type Preferences = z.infer<typeof preferencesSchema>;

// Applies for this page session even when browser storage is blocked.
let session: Preferences | undefined;

export function readPreferences(): Preferences {
	if (session) return session;
	try {
		session = preferencesSchema.parse(JSON.parse(window.localStorage.getItem(key) ?? '{}'));
	} catch {
		session = preferencesSchema.parse({});
	}
	return session;
}
export function savePreferences(change: Partial<Preferences>) {
	session = { ...readPreferences(), ...change };
	try {
		window.localStorage.setItem(key, JSON.stringify(session));
	} catch {
		// Storage may be full or blocked; the choice still applies for this page session.
	}
}
