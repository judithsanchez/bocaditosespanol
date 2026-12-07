import { loadEnvFile } from 'node:process';
import { resolve } from 'node:path';
import { adminRuntimeSchema } from '../contracts/config/admin-runtime';
/** Only explicit local dev/admin configuration may start these private write tools. */
export function requireLocalAdminRuntime(root: string) {
	try {
		loadEnvFile(resolve(root, '.env'));
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
	}
	// Local admin tools may keep the Claude key under the existing private CLAUDE_CODE name.
	process.env.ANTHROPIC_API_KEY ||= process.env.CLAUDE_CODE;
	const parsed = adminRuntimeSchema.safeParse({
		APP_ENV: process.env.APP_ENV,
		APP_MODE: process.env.APP_MODE,
	});
	if (!parsed.success || parsed.data.APP_ENV !== 'dev' || parsed.data.APP_MODE !== 'admin')
		throw Error(
			'Local admin tools require APP_ENV=dev and APP_MODE=admin in .env or the process environment.',
		);
	return parsed.data;
}
