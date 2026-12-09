/** Small typed boundary around the official IFrame API. No media downloading. */
interface Player {
	getCurrentTime(): number;
	getDuration(): number;
	getAvailablePlaybackRates(): number[];
	getPlaybackRate(): number;
	setPlaybackRate(rate: number): void;
	cueVideoById(options: { videoId: string; startSeconds: number }): void;
	getPlayerState(): number;
	seekTo(seconds: number, allowSeekAhead: boolean): void;
	pauseVideo(): void;
	unloadModule(module: string): void;
	playVideo(): void;
	destroy(): void;
}
interface YouTubeApi {
	Player: new (
		frame: HTMLIFrameElement,
		options: {
			events: {
				onReady(): void;
				onStateChange(): void;
				onError(): void;
				onPlaybackRateChange(): void;
				onApiChange(): void;
			};
		},
	) => Player;
}
declare global {
	interface Window {
		YT?: YouTubeApi;
		onYouTubeIframeAPIReady?: () => void;
	}
}
let loading: Promise<YouTubeApi> | undefined;
function loadApi() {
	if (window.YT?.Player) return Promise.resolve(window.YT);
	return (loading ??= new Promise<YouTubeApi>((resolve, reject) => {
		const script = document.createElement('script');
		const previous = window.onYouTubeIframeAPIReady;
		const timeout = setTimeout(() => {
			loading = undefined;
			reject(Error('PLAYER_TIMEOUT'));
		}, 15000);
		window.onYouTubeIframeAPIReady = () => {
			previous?.();
			clearTimeout(timeout);
			if (window.YT) resolve(window.YT);
		};
		script.src = 'https://www.youtube.com/iframe_api';
		script.onerror = () => {
			clearTimeout(timeout);
			loading = undefined;
			script.remove();
			reject(Error('PLAYER_UNAVAILABLE'));
		};
		document.head.append(script);
	}));
}
export function attachYouTube(
	frame: HTMLIFrameElement,
	onTime: (seconds: number) => void,
	onError: () => void,
	onRates: (available: number[], current: number) => void,
) {
	let player: Player | undefined,
		disposed = false,
		ready = false,
		playbackVisible = true;
	let timer: ReturnType<typeof setInterval> | undefined;
	const hideCaptions = () => player?.unloadModule?.('captions');
	let pendingPausedSeek: number | undefined;
	let loop: { start: number; end: number | null } | undefined;
	let desiredRate = 1;
	const applyRate = () => {
		if (!ready || !player) return;
		const rates = player.getAvailablePlaybackRates();
		// Undefined while a video is being cued; the "cued" state change applies it again.
		if (!rates) return;
		if (rates.includes(desiredRate)) player.setPlaybackRate(desiredRate);
		onRates(rates, player.getPlaybackRate());
	};
	const positionPaused = (seconds: number) => {
		if (!player) return;
		if ([-1, 5].includes(player.getPlayerState())) {
			player.cueVideoById({
				videoId: new URL(frame.src).pathname.split('/').pop()!,
				startSeconds: seconds,
			});
		} else {
			player.seekTo(seconds, true);
			player.pauseVideo();
		}
	};
	const sample = () => {
		if (
			ready &&
			!disposed &&
			!document.hidden &&
			playbackVisible &&
			player &&
			[1, 0].includes(player.getPlayerState())
		) {
			const seconds = player.getCurrentTime();
			const end = loop?.end ?? player.getDuration();
			if (loop && end > loop.start && seconds >= end) {
				const ended = player.getPlayerState() === 0;
				player.seekTo(loop.start, true);
				if (ended) player.playVideo();
				return;
			}
			// A seek can briefly report a position before the exact cue.
			if (loop && seconds < loop.start) return;
			onTime(seconds);
		}
	};
	const stateChanged = () => {
		clearInterval(timer);
		if (!playbackVisible || document.hidden) {
			if (ready && player && [1, 3].includes(player.getPlayerState())) player.pauseVideo();
			return;
		}
		sample();
		// The player object has no methods until YouTube reports it ready.
		if (ready && player?.getPlayerState() === 1) timer = setInterval(sample, 200);
	};
	const visible = () => {
		stateChanged();
	};
	document.addEventListener('visibilitychange', visible);
	void loadApi()
		.then((api) => {
			if (disposed) return;
			player = new api.Player(frame, {
				events: {
					onReady: () => {
						ready = true;
						hideCaptions();
						if (pendingPausedSeek !== undefined && playbackVisible) {
							positionPaused(pendingPausedSeek);
							pendingPausedSeek = undefined;
						}
						applyRate();
						stateChanged();
					},
					// The app shows its own lyrics. YouTube has no "captions off" embed setting and
					// follows the viewer's account choice, so unload the module when it appears.
					// unloadModule is not in YouTube's documented API.
					onApiChange: hideCaptions,
					onStateChange: () => {
						// Captions load when playback starts, after the first API change.
						hideCaptions();
						if (player?.getPlayerState() === 5) applyRate();
						stateChanged();
					},
					onPlaybackRateChange: () => {
						if (player) {
							desiredRate = player.getPlaybackRate();
							onRates(player.getAvailablePlaybackRates(), desiredRate);
						}
					},
					onError: () => {
						clearInterval(timer);
						onError();
					},
				},
			});
		})
		.catch(() => {
			if (!disposed) onError();
		});
	return {
		setLoop(range: { start: number; end: number | null } | undefined) {
			loop = range;
		},
		setRate(rate: number) {
			desiredRate = rate;
			applyRate();
		},
		setVisible(visible: boolean) {
			playbackVisible = visible;
			if (!visible && ready) player?.pauseVideo();
			stateChanged();
		},
		seekPaused(seconds: number) {
			if (!playbackVisible || document.hidden) return;
			if (!ready) {
				pendingPausedSeek = seconds;
				return;
			}
			positionPaused(seconds);
		},
		seek(seconds: number) {
			if (ready && playbackVisible && !document.hidden) player?.seekTo(seconds, true);
		},
		pause() {
			if (ready) player?.pauseVideo();
		},
		togglePlay() {
			if (!ready || !player || !playbackVisible || document.hidden) return;
			// 1 = playing, 3 = buffering: both count as "playing" for the toggle.
			if ([1, 3].includes(player.getPlayerState())) player.pauseVideo();
			else player.playVideo();
		},
		dispose() {
			disposed = true;
			clearInterval(timer);
			document.removeEventListener('visibilitychange', visible);
			player?.destroy();
		},
	};
}
