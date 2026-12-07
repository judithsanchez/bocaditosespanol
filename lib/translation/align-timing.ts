import { lyricTimingSchema } from '../contracts/translation/lyric-timing';
export function alignLyricTiming(
	lyrics: string,
	sentences: { sentenceId: string; start: number; end: number }[],
	syncedLyrics: string | null,
) {
	if (!syncedLyrics) return null;
	const normalize = (s: string) => s.normalize('NFC').replace(/\s+/gu, '');
	const raw: { time: number; text: string }[] = [];
	const offset = Number(/\[offset:([+-]?\d+)\]/i.exec(syncedLyrics)?.[1] ?? 0) / 1000;
	for (const line of syncedLyrics.split(/\r\n|\n|\r/)) {
		const m = /^((?:\[\d+:\d{2}(?:\.\d+)?\])+)[ \t]*(.*)$/.exec(line);
		if (!m) {
			if (line.trim() && !/^\[[a-z]+:[^\]]*\]$/i.test(line.trim())) return null;
			continue;
		}
		for (const t of m[1].matchAll(/\[(\d+):(\d{2}(?:\.\d+)?)\]/g)) {
			if (Number(t[2]) >= 60) return null;
			raw.push({
				time: Math.max(0, Number(t[1]) * 60 + Number(t[2]) - offset),
				text: normalize(m[2]),
			});
		}
	}
	raw.sort((a, b) => a.time - b.time);
	if (!raw.length || raw.map((c) => c.text).join('') !== normalize(lyrics)) return null;
	const ranges = sentences.map((s) => ({
		id: s.sentenceId,
		start: normalize(lyrics.slice(0, s.start)).length,
		end: normalize(lyrics.slice(0, s.end)).length,
	}));
	let position = 0;
	const cues = raw.map((c) => {
		const s = ranges.find((s) => position >= s.start && position < s.end);
		position += c.text.length;
		return { startSeconds: c.time, sentenceId: c.text ? (s?.id ?? null) : null };
	});
	const snapshot = lyricTimingSchema.parse({ provider: 'LRCLIB', cues });
	return snapshot;
}
