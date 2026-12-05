import symbol from '../../docs/design/ui/assets/logo-symbol.svg?raw';

export function element<K extends keyof HTMLElementTagNameMap>(
	tag: K,
	className = '',
	text?: string,
): HTMLElementTagNameMap[K] {
	const node = document.createElement(tag);
	node.className = className;
	if (text !== undefined) node.textContent = text;
	return node;
}

export function logo() {
	const link = element('a', 'logo');
	link.href = '#/songs';
	link.setAttribute('aria-label', 'Back to songs');
	// Only the checked-in, original SVG is inserted as markup. Content uses textContent.
	link.innerHTML = symbol;
	link.querySelector('svg')?.setAttribute('aria-hidden', 'true');
	return link;
}

export function button(label: string, className = '', action?: () => void) {
	const node = element('button', className, label);
	node.type = 'button';
	if (action) node.addEventListener('click', action);
	return node;
}

export function focusHeading(node: HTMLElement) {
	node.tabIndex = -1;
	node.focus({ preventScroll: true });
}
