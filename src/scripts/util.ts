export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
export const root = document.documentElement;
export const isCalm = () => root.classList.contains('calm');
export const rtl = root.dir === 'rtl';
export const UI = JSON.parse($('#ui').textContent!);
export const say = (t: string) => { $('#live').textContent = ''; setTimeout(() => ($('#live').textContent = t), 50); };
export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const store = { get: (k: string, s: Storage = localStorage) => { try { return s.getItem(k); } catch { return null; } }, set: (k: string, v: string, s: Storage = localStorage) => { try { s.setItem(k, v); } catch { /* stockage indisponible */ } } };
/** Petit bus d'événements entre sections : room (pièce choisie), mood, line. */
export const emit = (n: string, d?: unknown) => document.dispatchEvent(new CustomEvent('ajaa:' + n, { detail: d }));
export const on = <T>(n: string, f: (d: T) => void) => document.addEventListener('ajaa:' + n, (e) => f((e as CustomEvent).detail));
