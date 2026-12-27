import gsap from 'gsap';
import { $, $$, isCalm, on } from './util';

/** Change l'attitude de la mascotte, avec un petit rebond. */
export function pose(box: HTMLElement, name: string) {
  const a = $<SVGSVGElement>('.mascot', box); a.dataset.pose = name; if (isCalm()) return;
  gsap.fromTo(a, { scaleY: 0.86, scaleX: 1.08 }, { scaleY: 1, scaleX: 1, duration: 0.8, ease: 'elastic.out(1.1,.45)', transformOrigin: '50% 100%', overwrite: true });
  gsap.fromTo(box, { y: 0 }, { keyframes: { y: [0, -16, 0] }, duration: 0.4, ease: 'sine.out', overwrite: true });
}
/** Le regard suit le pointeur et les yeux clignent de temps en temps. Rien de tout cela en mode calme. */
function alive() {
  const A = $$<SVGSVGElement>('.mascot'); let raf = 0;
  const seen = () => A.filter((a) => { const b = a.getBoundingClientRect(); return b.width && b.bottom > 0 && b.top < innerHeight; });
  addEventListener('pointermove', (e) => { if (raf || isCalm()) return; raf = requestAnimationFrame(() => { raf = 0; for (const a of seen()) { const b = a.getBoundingClientRect(), dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - b.height / 2, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 260); gsap.to($('.a-pupils', a), { x: (dx / l) * 6 * k, y: (dy / l) * 7 * k, duration: 0.45, overwrite: 'auto' }); } }); }, { passive: true });
  const blink = () => { if (!isCalm() && !document.hidden) for (const a of seen()) gsap.to($('.a-eyes', a), { scaleY: 0.08, duration: 0.07, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }); setTimeout(blink, 2600 + Math.random() * 3600); };
  setTimeout(blink, 1800);
}
export function initMascot() {
  alive();
  const hero = $('.hero-mascot'); let back = 0;
  const joy = (ms = 1800) => { pose(hero, 'joie'); clearTimeout(back); back = window.setTimeout(() => pose(hero, 'bonjour'), ms); };
  hero.addEventListener('click', () => joy()); on('home-found', () => joy(3200));
  on<number>('grown', (n) => pose($('.grow-mascot'), n > 2 ? 'joie' : n ? 'merci' : 'question'));
  on('placed', () => pose($('.sup-mascot'), 'joie'));
}
