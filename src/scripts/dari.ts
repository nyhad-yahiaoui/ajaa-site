import gsap from 'gsap';
import { animate } from 'motion';
import { $, $$, UI, isCalm, on, rtl } from './util';

export type Mood = 'calm' | 'happy' | 'joy' | 'oh' | 'curious' | 'quiet' | 'phones' | 'stress';
/** Machine à états de Dari. Chaque section a une humeur et une couleur ; un geste revient toujours à l'humeur de base. */
const REST: Record<string, { mood: Mood; knob: string }> = {
  home: { mood: 'happy', knob: '#FFD27A' }, story: { mood: 'curious', knob: '#F9B8C9' }, spaces: { mood: 'happy', knob: '#FFD27A' }, crisis: { mood: 'quiet', knob: '#CEC9C4' },
  activities: { mood: 'happy', knob: '#F9B8C9' }, community: { mood: 'happy', knob: '#FFD27A' }, blue: { mood: 'happy', knob: '#FFD27A' }, green: { mood: 'happy', knob: '#FFD27A' }, orange: { mood: 'happy', knob: '#FFD27A' },
  autism: { mood: 'phones', knob: '#FFD27A' }, census: { mood: 'curious', knob: '#8F6FD0' }, support: { mood: 'happy', knob: '#FFD27A' }, contact: { mood: 'happy', knob: '#FFD27A' },
};
const instances = $$<SVGSVGElement>('.dari');
export const setMood = (el: Element, m: Mood) => el.setAttribute('data-mood', m);

export function wave(el: Element, times = 3) {
  if (isCalm()) return;
  gsap.timeline().to($('.d-arm-r', el), { svgOrigin: '153 142', rotation: -92, duration: 0.3, ease: 'back.out(2)' }).to($('.d-arm-r', el), { rotation: -62, duration: 0.16, repeat: times * 2 - 1, yoyo: true, ease: 'sine.inOut' }).to($('.d-arm-r', el), { rotation: 0, duration: 0.35 });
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

  // Le regard suit le pointeur, doucement
  let raf = 0;
  addEventListener('pointermove', (e) => {
    if (raf || isCalm()) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      for (const d of instances) {
        const b = d.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight || !b.width) continue;
        const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2), l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 260);
        gsap.to($('.d-face', d), { x: (dx / l) * 6 * k, y: (dy / l) * 4 * k, duration: 0.45, overwrite: 'auto' });
      }
    });
  }, { passive: true });

  // Clignement irrégulier, comme un vrai
  const blink = () => {
    if (!isCalm() && !document.hidden) for (const d of instances) gsap.to($('.d-eyes', d), { scaleY: 0.08, duration: 0.07, yoyo: true, repeat: Math.random() < 0.25 ? 3 : 1, transformOrigin: '50% 50%', delay: Math.random() * 0.4 });
    setTimeout(blink, 2200 + Math.random() * 3600);
  };
  setTimeout(blink, 1800);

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
