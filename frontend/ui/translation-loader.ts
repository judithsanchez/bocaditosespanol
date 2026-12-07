import symbol from '../../docs/design/ui/assets/logo-symbol.svg?raw';
import { element } from './dom';

/**
 * Shown only while a learner translation is being created (owner-approved 2026-12-06; see
 * docs/design/prototypes/README.md). The original logo bounces like a calm ball in front of
 * playful lines. No status text is shown; screen readers get an invisible "Loading" label.
 *
 * Motion: a tiny physics simulation plans about 12 s of flight at a time. Each floor bounce
 * relaunches to a random height with a new sideways speed and spin, so the path never repeats.
 * Every flight is one Web Animations API transform animation, which browsers play on the
 * compositor; the script only wakes once per flight to plan the next one.
 */
const MESSAGES = [
	'Cutting your song into bocaditos…',
	'Bite-sized Spanish, coming right up…',
	'Ya casi…',
	'Paciencia…',
	'Asking the singer what they really meant…',
];
const MESSAGE_MS = 4000;
const FADE_MS = 350;

// Calm energy. Speeds are in pixels per second so phones and wide screens feel alike.
const GRAVITY = 900;
const SPEED = [90, 230] as const;
const PEAK = [0.3, 0.95] as const; // relaunch height as a share of the free height
const SPIN = 0.45; // degrees per second per pixel-per-second of sideways speed
const SQUASH = 0.2;
const FPS = 60;
const FLIGHT_SECONDS = 12;

interface BallState {
	x: number;
	y: number;
	vx: number;
	vy: number;
	angle: number;
	spin: number;
	sinceFloor: number;
	sinceWall: number;
	impact: number;
}

const random = (low: number, high: number) => low + Math.random() * (high - low);
const round = (value: number) => Math.round(value * 100) / 100;

export function translationLoader() {
	const page = element('main', 'translation-loader');
	// No visible status text: the bouncing logo and rotating lines are the whole loader.
	page.setAttribute('aria-busy', 'true');
	page.setAttribute('aria-label', 'Loading');
	const message = element('p', 'translation-loader-message');
	message.setAttribute('aria-hidden', 'true');
	const ball = element('div', 'translation-loader-ball');
	ball.setAttribute('aria-hidden', 'true');
	// Only the checked-in, original SVG is inserted as markup.
	ball.innerHTML = symbol;
	page.append(message, ball);

	let disposed = false;

	// Random order: every line once before any repeats, never the same line twice in a row.
	let bag: string[] = [];
	const nextMessage = () => {
		if (!bag.length) {
			bag = [...MESSAGES];
			for (let i = bag.length - 1; i > 0; i--) {
				const j = Math.floor(Math.random() * (i + 1));
				[bag[i], bag[j]] = [bag[j], bag[i]];
			}
			if (bag[bag.length - 1] === message.textContent) bag.unshift(bag.pop()!);
		}
		return bag.pop()!;
	};
	message.textContent = nextMessage();
	let fade: ReturnType<typeof setTimeout> | undefined;
	const rotation = setInterval(() => {
		message.classList.add('is-changing');
		fade = setTimeout(() => {
			message.textContent = nextMessage();
			message.classList.remove('is-changing');
		}, FADE_MS);
	}, MESSAGE_MS);

	const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
	let flight: { animation: Animation; states: BallState[] } | undefined;

	function plan(from: BallState | undefined) {
		const width = ball.offsetWidth;
		const height = ball.offsetHeight;
		const W = Math.max(0, page.clientWidth - width);
		const H = Math.max(0, page.clientHeight - height);
		const launch = () => -Math.sqrt(2 * GRAVITY * random(PEAK[0], PEAK[1]) * H);
		const sideways = (sign: number) => sign * random(SPEED[0], SPEED[1]);
		const s: BallState = from
			? { ...from, x: Math.min(Math.max(from.x, 0), W), y: Math.min(Math.max(from.y, 0), H) }
			: {
					x: random(0, W),
					y: random(0, H * 0.3),
					vx: sideways(Math.random() < 0.5 ? -1 : 1),
					vy: 0,
					angle: 0,
					spin: 0,
					sinceFloor: 9,
					sinceWall: 9,
					impact: 0,
				};
		if (!from) s.spin = s.vx * SPIN;
		const frames: Keyframe[] = [];
		const states: BallState[] = [];
		const dt = 1 / FPS;
		for (let i = 0; i <= FLIGHT_SECONDS * FPS; i++) {
			// Squash right after impacts, recovering within about 0.15 s.
			const floorSquash = SQUASH * s.impact * Math.exp(-s.sinceFloor / 0.05);
			const wallSquash = SQUASH * 0.8 * Math.exp(-s.sinceWall / 0.05);
			const sx = 1 + floorSquash - wallSquash;
			const sy = 1 - floorSquash + wallSquash * 0.6;
			const y = s.y + (floorSquash * height) / 2; // keep the squashed ball on the floor
			frames.push({
				transform: `translate(${round(s.x)}px, ${round(y)}px) scale(${round(sx)}, ${round(sy)}) rotate(${round(s.angle)}deg)`,
			});
			states.push({ ...s });
			s.vy += GRAVITY * dt;
			s.x += s.vx * dt;
			s.y += s.vy * dt;
			s.angle += s.spin * dt;
			s.sinceFloor += dt;
			s.sinceWall += dt;
			if (s.y >= H) {
				s.impact = Math.min(1, Math.abs(s.vy) / Math.sqrt(2 * GRAVITY * Math.max(H, 1)));
				s.y = H;
				s.vy = launch();
				s.vx = sideways(Math.sign(s.vx) || 1);
				s.spin = s.vx * SPIN * random(0.5, 1.5) * (Math.random() < 0.3 ? -1 : 1);
				s.sinceFloor = 0;
			}
			if (s.y < 0) {
				s.y = 0;
				s.vy = Math.abs(s.vy) * 0.5;
			}
			if (s.x <= 0 || s.x >= W) {
				s.x = s.x <= 0 ? 0 : W;
				s.vx = sideways(s.x === 0 ? 1 : -1);
				s.spin = -s.spin * random(0.7, 1.2);
				s.sinceWall = 0;
			}
		}
		return { frames, states };
	}

	function fly(from: BallState | undefined) {
		const { frames, states } = plan(from);
		const animation = ball.animate(frames, {
			duration: ((frames.length - 1) * 1000) / FPS,
			fill: 'forwards',
		});
		flight?.animation.cancel();
		flight = { animation, states };
		animation.finished.then(
			() => {
				if (!disposed && flight?.animation === animation) fly(states[states.length - 1]);
			},
			() => {}, // cancelled: a newer flight or dispose took over
		);
	}

	// Where the ball is now, so a resize continues smoothly instead of jumping.
	function current() {
		if (!flight) return undefined;
		const time = Number(flight.animation.currentTime ?? 0);
		return flight.states[Math.min(flight.states.length - 1, Math.floor((time / 1000) * FPS))];
	}

	function start() {
		if (disposed || !page.isConnected || !page.clientWidth) return;
		if (lessMotion.matches) {
			flight?.animation.cancel();
			flight = undefined;
			return;
		}
		fly(current());
	}
	// Also fires once the page is first laid out, which starts the first flight.
	const resize = new ResizeObserver(start);
	resize.observe(page);
	lessMotion.addEventListener('change', start);

	function dispose() {
		disposed = true;
		clearInterval(rotation);
		clearTimeout(fade);
		resize.disconnect();
		lessMotion.removeEventListener('change', start);
		flight?.animation.cancel();
		flight = undefined;
	}

	return { element: page, dispose };
}
