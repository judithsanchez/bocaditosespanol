import { privatePrompt } from '../prompts';
export const IDENTITY_RECOVERY_PROMPT_VERSION = 'identity-recovery-v2';
export const identityRecoveryPrompt = () => privatePrompt('IDENTITY_RECOVERY_PROMPT');
