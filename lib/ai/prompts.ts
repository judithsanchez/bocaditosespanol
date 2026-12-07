/** Private prompts come only from server-side environment variables, never source code or browsers. */
export type PrivatePromptName =
	'TRANSLATION_PROMPT' | 'IDENTITY_RECOVERY_PROMPT' | 'LEXICAL_REVIEW_PROMPT';
export function privatePrompt(name: PrivatePromptName): string {
	const value = process.env[name];
	if (!value?.trim())
		throw Error(`PROMPT_NOT_CONFIGURED: set ${name} in .env or the host environment.`);
	return value;
}
