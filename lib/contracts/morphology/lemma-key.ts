import { lexicalKey } from '../shared/lexical-key';
import { LemmaReference } from './lemma-reference';
export const lemmaKey = (ref: LemmaReference) =>
	JSON.stringify([lexicalKey(ref.lemma), ref.partOfSpeech]);
