import { tokenRunStatusSchema } from '../../lib/contracts/token-run/status';
import { tokenRunStartSchema } from '../../lib/contracts/token-run/start';
const origin = 'http://127.0.0.1:4325';
export async function getRunnerStatus(signal?: AbortSignal) {
	const response = await fetch(origin + '/status', {
		credentials: 'omit',
		cache: 'no-store',
		signal: signal ?? AbortSignal.timeout(5000),
	});
	if (!response.ok) throw Error('Processing service is unavailable.');
	return tokenRunStatusSchema.parse(await response.json());
}
export async function startProcessing(recordId: number, key: string, youtubeVideoId?: string) {
	const response = await fetch(origin + '/run', {
		method: 'POST',
		credentials: 'omit',
		headers: { 'Content-Type': 'application/json', 'X-Token-Run': '1', 'X-Idempotency-Key': key },
		body: JSON.stringify({ recordId, youtubeVideoId }),
		signal: AbortSignal.timeout(10000),
	});
	if (response.status === 409)
		throw Error('Another song is processing. Check its status before retrying.');
	if (!response.ok) throw Error('The processing request was not accepted.');
	return tokenRunStartSchema.parse(await response.json());
}
