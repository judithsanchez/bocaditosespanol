import { text } from './text';
export function lexicalKey(value: string): string {
	return text.parse(value).normalize('NFC').toLocaleLowerCase('es');
}
