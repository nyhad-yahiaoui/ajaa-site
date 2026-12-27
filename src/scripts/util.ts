export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
export const root = document.documentElement;
export const isCalm = () => root.classList.contains('calm');
export const rtl = root.dir === 'rtl';
export const UI = JSON.parse($('#ui').textContent!);
export const say = (t: string) => { $('#live').textContent = ''; setTimeout(() => ($('#live').textContent = t), 50); };
const area = (k: 'local' | 'session') => (k === 'local' ? localStorage : sessionStorage);
export const store = { get: (k: string, s: 'local' | 'session' = 'local') => { try { return area(s).getItem(k); } catch { return null; } }, set: (k: string, v: string, s: 'local' | 'session' = 'local') => { try { area(s).setItem(k, v); } catch { /* stockage indisponible */ } } };
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Petite transition de contenu, sans effet en mode calme. */
export const nudge = (el: Element, k: Keyframe[], duration = 450) => { if (!isCalm()) el.animate(k, { duration, easing: 'cubic-bezier(.22,1,.36,1)' }); };
/** Appelle f à chaque image, seulement quand l'élément est à l'écran. */
export function whileVisible(el: Element, f: (now: number) => void) {
  let on = false, id = 0; const loop = (n: number) => { f(n); id = requestAnimationFrame(loop); };
  new IntersectionObserver((e) => { const v = e[e.length - 1].isIntersecting; if (v === on) return; on = v; cancelAnimationFrame(id); if (v) id = requestAnimationFrame(loop); }, { rootMargin: '80px' }).observe(el);
}
/** Petit bus d'événements entre sections. */
export const emit = (n: string, d?: unknown) => document.dispatchEvent(new CustomEvent('ajaa:' + n, { detail: d }));
export const on = <T>(n: string, f: (d: T) => void) => document.addEventListener('ajaa:' + n, (e) => f((e as CustomEvent).detail));
