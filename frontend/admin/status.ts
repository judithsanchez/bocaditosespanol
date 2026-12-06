import type { TokenRunStatus } from '../../lib/contracts/token-run/status';
import { getRunnerStatus } from './runner-client';
/** No idle/background polling. Visibility/focus refresh discovers work started elsewhere. */
export function watchRunner(update: (state: TokenRunStatus | null) => void) {
	let timer: ReturnType<typeof setTimeout> | undefined,
		controller: AbortController | undefined,
		stopped = false;
	async function refresh() {
		if (stopped || document.hidden) return;
		clearTimeout(timer);
		controller?.abort();
		controller = new AbortController();
		const current = controller;
		const timeout = setTimeout(() => current.abort(), 5000);
		try {
			const state = await getRunnerStatus(current.signal);
			if (current !== controller || stopped) return;
			update(state);
			if (state.running) timer = setTimeout(() => void refresh(), 1500);
		} catch {
			if (current === controller && !stopped && !document.hidden) update(null);
		} finally {
			clearTimeout(timeout);
		}
	}
	const visible = () => {
		if (document.hidden) {
			clearTimeout(timer);
			controller?.abort();
		} else void refresh();
	};
	document.addEventListener('visibilitychange', visible);
	window.addEventListener('focus', visible);
	void refresh();
	return {
		refresh,
		stop() {
			stopped = true;
			clearTimeout(timer);
			controller?.abort();
			document.removeEventListener('visibilitychange', visible);
			window.removeEventListener('focus', visible);
		},
	};
}
