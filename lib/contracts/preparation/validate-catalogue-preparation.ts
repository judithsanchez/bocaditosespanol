import { cataloguePreparationRequestSchema } from './catalogue-preparation-request';
import { cataloguePreparationResultSchema } from './catalogue-preparation-result';
export function validateCataloguePreparation(requestInput: unknown, resultInput: unknown) {
	const request = cataloguePreparationRequestSchema.parse(requestInput);
	const result = cataloguePreparationResultSchema.parse(resultInput);
	const songId = result.state === 'PREPARED' ? result.grammar.songId : result.songId;
	if (request.requestId !== result.requestId || request.songId !== songId)
		throw new Error('Catalogue request mismatch');
	return result;
}
