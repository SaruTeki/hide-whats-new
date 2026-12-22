const MAIN_WINDOW_NAME = 'SP Desktop_uid0';
const HIDDEN_ATTR = 'data-hide-whats-new';
const STYLE_ATTR = 'data-hide-whats-new-style';
const HIDDEN_SELECTOR = `[${HIDDEN_ATTR}]`;
const NEWS_LIST_SELECTOR = '[role="list"], [role="grid"]';
const GEAR_SELECTORS = ['svg.SVGIcon_Settings', 'svg[class*="Settings"]', '[class*="SVGIcon_Settings"]'];
const PANEL_CLASS = 'Panel';
const LIBRARY_HOME_SELECTOR = '._4jbG0oe2QO4-, .-Jz-lDb1AVM-';
const HEADING_LABELS = new Set([
	"what's new",
	'whats new',
	'nouveautés',
	'nouveautes',
	'neuigkeiten',
	'novedades',
	'novità',
	'novita',
	'nieuw',
	'nowości',
	'nowosci',
	'что нового',
	'新品',
	'新着',
	'새 소식',
	'novidades',
	'nytt',
	'nyt',
	'yenilikler',
]);
const DOCUMENT_POSITION_FOLLOWING = 4;
const CHECK_INTERVAL_MS = 500;
const MAX_WRAPPER_LEVELS = 2;
const STYLE_TEXT = `${HIDDEN_SELECTOR} { display: none !important; }\n`;

interface PopupLike {
	m_strName?: string;
	m_popup?: unknown;
	window?: unknown;
}

interface WindowLike {
	document?: Document;
	closed?: boolean;
	window?: WindowLike;
}

interface PopupManagerLike {
	GetExistingPopup?(name: string): PopupLike | null | undefined;
	GetPopups?(): PopupLike[] | null | undefined;
}

interface WhatsNewSection {
	root: HTMLElement;
}

export interface HideWhatsNewController {
	start(): void;
	dispose(): void;
}

function getSectionOfList(list: HTMLElement, gearSelector: string): WhatsNewSection | null {
	let root: HTMLElement | null = list.parentElement;

	for (let level = 0; root && level < 6; level++, root = root.parentElement) {
		const rootLists = root.querySelectorAll(NEWS_LIST_SELECTOR);
		if (rootLists.length !== 1 || rootLists[0] !== list) return null;

		const gear = Array.from(root.querySelectorAll<SVGElement>(gearSelector)).find(
			(svg) => (svg.compareDocumentPosition(list) & DOCUMENT_POSITION_FOLLOWING) !== 0,
		);

		if (gear) return { root };
	}

	return null;
}

function normalizeHeading(text: string): string {
	return text.replace(/\u2019/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
}

function findPanelAncestor(start: Element | null, doc: Document): HTMLElement | null {
	let node = start;

	for (let level = 0; node && level < 8; level++, node = node.parentElement) {
		if (node === doc.body || node === doc.documentElement || node.id === 'popup_target') break;
		if (node.classList.contains(PANEL_CLASS)) return node as HTMLElement;
	}

	return null;
}

function findListAncestor(start: Element | null, doc: Document): HTMLElement | null {
	let node = start;

	for (let level = 0; node && level < 8; level++, node = node.parentElement) {
		if (node === doc.body || node === doc.documentElement || node.id === 'popup_target') break;
		if (node.querySelector(NEWS_LIST_SELECTOR)) return node as HTMLElement;
	}

	return null;
}

function isHeadingElement(element: Element): boolean {
	const text = element.textContent ?? '';
	return text.length > 0 && text.length <= 64 && HEADING_LABELS.has(normalizeHeading(text));
}

function hasKnownHeading(root: HTMLElement): boolean {
	return Array.from(root.querySelectorAll('*')).some(isHeadingElement);
}

function addSectionFrom(
	start: Element | null,
	doc: Document,
	seen: Set<HTMLElement>,
	sections: WhatsNewSection[],
	requireListOrHeading: boolean,
): void {
	const root = findPanelAncestor(start, doc) ?? findListAncestor(start, doc);
	if (!root || seen.has(root)) return;
	if (requireListOrHeading && !root.querySelector(NEWS_LIST_SELECTOR) && !hasKnownHeading(root)) return;

	seen.add(root);
	sections.push({ root });
}

function findSectionsFromGear(scope: ParentNode, doc: Document): WhatsNewSection[] {
	const sections: WhatsNewSection[] = [];
	const seen = new Set<HTMLElement>();

	for (const gear of Array.from(scope.querySelectorAll(GEAR_SELECTORS.join(', ')))) {
		addSectionFrom(gear.parentElement, doc, seen, sections, true);
	}

	return sections;
}

function findSectionsFromHeading(scope: ParentNode, doc: Document): WhatsNewSection[] {
	const sections: WhatsNewSection[] = [];
	const seen = new Set<HTMLElement>();
	const labels = Array.from(scope.querySelectorAll('*')).filter(isHeadingElement);

	for (const label of labels) {
		addSectionFrom(label.parentElement, doc, seen, sections, false);
	}

	return sections;
}

function isLibraryHome(doc: Document): boolean {
	return !!doc.querySelector(LIBRARY_HOME_SELECTOR);
}

function findSections(doc: Document): WhatsNewSection[] {
	const scope = doc.getElementById('popup_target') ?? doc;
	const lists = Array.from(scope.querySelectorAll<HTMLElement>(NEWS_LIST_SELECTOR));
	const seen = new Set<HTMLElement>();
	const sections: WhatsNewSection[] = [];

	for (const list of lists) {
		for (const selector of GEAR_SELECTORS) {
			const section = getSectionOfList(list, selector);
			if (!section) continue;
			if (!seen.has(section.root)) {
				seen.add(section.root);
				sections.push(section);
			}
			break;
		}
	}

	if (sections.length > 0) return sections;
	if (!isLibraryHome(doc)) return [];

	const gearSections = findSectionsFromGear(scope, doc);
	if (gearSections.length > 0) return gearSections;

	return findSectionsFromHeading(scope, doc);
}

function resolvePopupWindow(popup: PopupLike | null | undefined): Window | null {
	const candidate = (popup?.window ?? popup?.m_popup) as WindowLike | null | undefined;
	if (!candidate) return null;

	if (candidate.document) return candidate as unknown as Window;
	if (candidate.window?.document) return candidate.window as unknown as Window;
	return null;
}

function getPopupManager(): PopupManagerLike | null {
	const scope = globalThis as unknown as { g_PopupManager?: PopupManagerLike };
	return scope.g_PopupManager ?? null;
}

function findMainDocument(): Document | null {
	const popupManager = getPopupManager();
	let mainWindow: Window | null = null;

	if (popupManager) {
		try {
			mainWindow = resolvePopupWindow(popupManager.GetExistingPopup?.(MAIN_WINDOW_NAME));
		} catch {
			mainWindow = null;
		}

		if (!mainWindow?.document) {
			try {
				const popups = popupManager.GetPopups?.() ?? [];
				for (const popup of popups) {
					const candidate = resolvePopupWindow(popup);
					if (candidate?.document?.getElementById('popup_target')) {
						mainWindow = candidate;
						break;
					}
				}
			} catch {
				mainWindow = null;
			}
		}
	}

	if (mainWindow?.document) {
		try {
			if (!mainWindow.closed) return mainWindow.document;
		} catch {
			// The window was closed while it was inspected.
		}
	}

	try {
		if (window.document?.getElementById('popup_target')) return window.document;
	} catch {
		// No local document in this context.
	}

	return null;
}

function ensureStyle(doc: Document): void {
	if (doc.querySelector(`style[${STYLE_ATTR}]`)) return;

	const style = doc.createElement('style');
	style.setAttribute(STYLE_ATTR, '');
	style.textContent = STYLE_TEXT;
	(doc.head ?? doc.documentElement)?.appendChild(style);
}

function collectHideTargets(section: WhatsNewSection, doc: Document): HTMLElement[] {
	const targets = [section.root];
	let current = section.root;

	// Hide the shelf's own padding and animation wrapper so no empty gap stays behind.
	for (let level = 0; level < MAX_WRAPPER_LEVELS; level++) {
		const parent = current.parentElement;
		if (
			!parent ||
			parent === doc.body ||
			parent === doc.documentElement ||
			parent.id === 'popup_target' ||
			parent.children.length !== 1
		) {
			break;
		}

		targets.push(parent);
		current = parent;
	}

	return targets;
}

function reconcileDocument(doc: Document): void {
	const targets = new Set<HTMLElement>();

	for (const section of findSections(doc)) {
		for (const target of collectHideTargets(section, doc)) {
			targets.add(target);
		}
	}

	doc.querySelectorAll<HTMLElement>(HIDDEN_SELECTOR).forEach((element) => {
		if (!targets.has(element)) element.removeAttribute(HIDDEN_ATTR);
	});

	for (const target of targets) {
		if (!target.hasAttribute(HIDDEN_ATTR)) target.setAttribute(HIDDEN_ATTR, '');
	}
}

function cleanupDocument(doc: Document | null): void {
	if (!doc) return;

	try {
		doc.querySelectorAll<HTMLElement>(HIDDEN_SELECTOR).forEach((element) => element.removeAttribute(HIDDEN_ATTR));
		doc.querySelectorAll(`style[${STYLE_ATTR}]`).forEach((element) => element.remove());
	} catch {
		// The document is already gone.
	}
}

export function createHideWhatsNewController(): HideWhatsNewController {
	let disposed = false;
	let timer: ReturnType<typeof setInterval> | null = null;
	let observer: MutationObserver | null = null;
	let observedDocument: Document | null = null;
	let observedBody: HTMLElement | null = null;
	let checkQueued = false;

	function attachObserver(doc: Document): void {
		if (observedDocument === doc && observedBody === doc.body && observer) return;

		if (observedDocument && observedDocument !== doc) cleanupDocument(observedDocument);
		observer?.disconnect();
		observer = null;
		observedDocument = doc;
		observedBody = doc.body;

		try {
			const Observer = doc.defaultView?.MutationObserver ?? MutationObserver;
			observer = new Observer(() => scheduleCheck());
			observer.observe(doc.body, { childList: true, subtree: true });
		} catch {
			observer = null;
		}
	}

	function runCheck(): void {
		if (disposed) return;

		try {
			const doc = findMainDocument();
			if (!doc?.body) return;

			attachObserver(doc);
			ensureStyle(doc);
			reconcileDocument(doc);
		} catch {
			// Steam can replace nodes while they are inspected.
		}
	}

	function scheduleCheck(): void {
		if (disposed || checkQueued) return;

		checkQueued = true;
		Promise.resolve().then(() => {
			checkQueued = false;
			runCheck();
		});
	}

	function start(): void {
		if (disposed || timer !== null) return;

		runCheck();
		timer = setInterval(runCheck, CHECK_INTERVAL_MS);
	}

	function dispose(): void {
		if (disposed) return;
		disposed = true;

		if (timer !== null) {
			clearInterval(timer);
			timer = null;
		}

		observer?.disconnect();
		observer = null;

		const previous = observedDocument;
		observedDocument = null;
		observedBody = null;
		cleanupDocument(previous);

		try {
			const current = findMainDocument();
			if (current && current !== previous) cleanupDocument(current);
		} catch {
			// The window is already closed.
		}
	}

	return { start, dispose };
}
