import { z } from 'zod';
export const youtubeVideoIdSchema = z.string().regex(/^[A-Za-z0-9_-]{11}$/);
/** Parse trusted YouTube URL shapes locally; never fetch the supplied address. */
export function youtubeVideoIdFromUrl(input: string): string | undefined {
	if (!input.trim()) return undefined;
	const url = new URL(input.trim());
	if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port)
		throw Error('Enter a valid YouTube video link.');
	const host = url.hostname.toLowerCase();
	const parts = url.pathname.split('/').filter(Boolean);
	let id: string | null = null;
	if (host === 'youtu.be' && parts.length === 1) id = parts[0];
	if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'].includes(host)) {
		if (url.pathname === '/watch') id = url.searchParams.get('v');
		else if (parts.length === 2 && ['shorts', 'embed', 'live'].includes(parts[0])) id = parts[1];
	}
	return youtubeVideoIdSchema.parse(id);
}
