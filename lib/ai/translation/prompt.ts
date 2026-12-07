import { privatePrompt } from '../prompts';
export const TRANSLATION_PROMPT_VERSION = 'translation-v2';
export const translationPrompt = () => privatePrompt('TRANSLATION_PROMPT');
