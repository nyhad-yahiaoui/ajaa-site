export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
export const root = document.documentElement;
export const isCalm = () => root.classList.contains('calm');
export const rtl = root.dir === 'rtl';
export const json = (id: string) => JSON.parse($('#' + id).textContent!);
export const say = (t: string) => { $('#live').textContent = ''; setTimeout(() => ($('#live').textContent = t), 50); };
export const remember = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* stockage indisponible */ } };
/** Un seul bouton enfoncé dans un groupe. */
export const press = (all: Element[], on: Element) => all.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));
