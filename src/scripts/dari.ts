import gsap from 'gsap';
import { animate } from 'motion';
import { $, $$, UI, isCalm, on, rtl } from './util';

import type { Mood } from './mascot';
export type { Mood };
/** Machine à états de Dari. Chaque section a une humeur et une couleur ; un geste revient toujours à l'humeur de base. */
const REST: Record<string, { mood: Mood; knob: string }> = {
  home: { mood: 'happy', knob: '#FFD88F' }, story: { mood: 'curious', knob: '#FBC4D2' }, spaces: { mood: 'happy', knob: '#FFD88F' }, crisis: { mood: 'quiet', knob: '#CEC9C4' },
  activities: { mood: 'happy', knob: '#FBC4D2' }, community: { mood: 'happy', knob: '#9DB8F0' }, blue: { mood: 'happy', knob: '#9DB8F0' }, green: { mood: 'happy', knob: '#9ADBB4' }, orange: { mood: 'happy', knob: '#FFC09A' },
  autism: { mood: 'phones', knob: '#FFD88F' }, census: { mood: 'curious', knob: '#C3B2F0' }, support: { mood: 'happy', knob: '#FFD88F' }, contact: { mood: 'happy', knob: '#FFD88F' },
};
const instances = $$('.dari');
/** Change l'humeur : la 3D suit data-mood, l'image fixe change de portrait. */
export const setMood = (el: Element, m: Mood) => { if (el.getAttribute('data-mood') === m) return; el.setAttribute('data-mood', m); const i = new Image(); i.onload = () => { if (el.getAttribute('data-mood') === m) $<HTMLImageElement>('img', el).src = i.src; }; i.src = `/img/dari-${m}.webp`; };

export function wave(el: Element, times = 3) {
  if (!isCalm()) el.dispatchEvent(new CustomEvent('wave', { detail: 0.35 + times * 0.5 }));
}
export function hop(el: Element, h = 26) {
  if (isCalm()) return;
  gsap.timeline().to(el, { scaleY: 0.86, scaleX: 1.09, duration: 0.12, transformOrigin: '50% 100%' }).to(el, { y: -h, scaleY: 1.07, scaleX: 0.95, duration: 0.24, ease: 'power2.out' }).to(el, { y: 0, scaleY: 0.9, scaleX: 1.06, duration: 0.22, ease: 'power2.in' }).to(el, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1,.4)' });
}

export function initDari() {
  const comp = $('#comp'), dari = $('#dari'), bubble = $('.bubble', comp), text = $('p', bubble);
  let base: Mood = 'happy', place = 'home', timer = 0, taps = 0, muted = false;
  const said = new Set<string>();
  if (location.hostname.endsWith('.netlify.app')) comp.classList.add('raised'); // Netlify pose son badge dans ce coin

  // La 3D se charge une fois la page prête, jamais en mode calme ni en économie de données
  let live = false; const wake = async () => { if (live || isCalm() || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return; live = true; try { (await import('./mascot-live')).bringToLife(instances); } catch { /* pas de WebGL : les images fixes restent */ } };
  const soon = () => ('requestIdleCallback' in window ? requestIdleCallback(() => void wake(), { timeout: 1500 }) : setTimeout(() => void wake(), 400)); if (document.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });
  $('.calm-btn').addEventListener('click', () => setTimeout(() => void wake()));

  const hide = () => { bubble.classList.remove('on'); text.textContent = ''; };
  const speak = (t: string, ms = 3200) => {
    if (comp.hidden || !t) return; clearTimeout(timer);
    text.textContent = t; bubble.classList.add('on');
    if (!isCalm()) animate(bubble, { opacity: [0, 1], scale: [0.7, 1], x: [rtl ? -20 : 20, 0] }, { type: 'spring', stiffness: 380, damping: 24 });
    timer = window.setTimeout(hide, ms + t.length * 35);
  };
  // Dari n'est jamais à deux endroits à la fois
  const away = new Set<Element>(); const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? away.add(e.target) : away.delete(e.target))); comp.classList.toggle('away', away.size > 0); }, { threshold: 0.35 }); io.observe($('.adapt-room')); io.observe($('.fin-stage')); const grow = document.querySelector('.grow-art'); if (grow) io.observe(grow);
  let sy = 0; addEventListener('scroll', () => { if (!bubble.classList.contains('on')) { sy = scrollY; return; } if (Math.abs(scrollY - sy) > innerHeight * 0.55) { sy = scrollY; hide(); } }, { passive: true });
  $('.b-close', bubble).addEventListener('click', () => { muted = true; clearTimeout(timer); hide(); $<HTMLButtonElement>('.comp-btn').focus({ preventScroll: true }); });

  on<string>('place', (p) => {
    if (p === place && !comp.hidden) return; const first = !said.has(p); place = p;
    const inHero = p === 'home', r = REST[p] ?? REST.home;
    if (inHero) { comp.hidden = true; hide(); return; }
    const was = comp.hidden; comp.hidden = false; base = r.mood; setMood(dari, base); dari.style.setProperty('--knob', r.knob);
    if (was && !isCalm()) gsap.fromTo('.comp-btn', { y: 140 }, { y: 0, duration: 0.8, ease: 'back.out(1.6)' });
    if (first && UI.dari.lines[p]) { said.add(p); if (!muted) { speak(UI.dari.lines[p]); if (p !== 'crisis') hop(dari, 16); } }
    if (p === 'crisis') gsap.killTweensOf(dari);
  });
  on<{ mood: Mood; ms?: number; line?: string }>('dari', ({ mood, ms = 1800, line }) => { setMood(dari, mood); if (mood === 'joy') hop(dari); if (line) speak(line); setTimeout(() => setMood(dari, base), ms); });

  $('.comp-btn').addEventListener('click', () => {
    muted = false; const t = UI.dari.taps[taps++ % UI.dari.taps.length]; speak(t);
    if (place === 'crisis') return; setMood(dari, taps % 3 === 2 ? 'oh' : 'joy'); hop(dari, 34); if (taps % 2) wave(dari); setTimeout(() => setMood(dari, base), 1600);
  });
}
