import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, isCalm, rtl } from './util';
gsap.registerPlugin(ScrollTrigger);

/** L'accueil : la maison s'ouvre, chaque pièce se présente, puis la maison se referme. Le défilement tient le fil ; en mode calme, tout est posé à plat. */
export function initTale() {
  const tale = $('#tale'), house = $('.house', tale), mv = Object.fromEntries($$('.mv', tale).map((g) => [g.dataset.k!, g])) as Record<string, HTMLElement>;
  let tl: gsap.core.Timeline | null = null;
  const field: Record<string, string> = { blue: '#C9DCF5', orange: '#F9DCC4', green: '#D4E7D2' };
  function build() {
    kill(); if (isCalm()) return; tale.classList.add('live');
    const stage = $('.stage', tale), W = stage.clientWidth, H = stage.clientHeight, mob = W < 860, r = house.getBoundingClientRect(), s0 = stage.getBoundingClientRect(), L = r.left - s0.left, T = r.top - s0.top, u = 830 / r.width;
    const bb: Record<string, { x: number; y: number; width: number; height: number }> = { blue: { x: 221.7, y: 9, width: 379.3, height: 408 }, green: { x: 9, y: 278, width: 528, height: 325 }, orange: { x: 437.9, y: 195, width: 383, height: 410 } }; // constantes : pendant l'ouverture, les pièces bougent encore
    /** Envoie le centre d'une pièce à un point de l'écran, à une hauteur donnée. */
    const to = (k: string, x: number, y: number, h: number) => { const b = bb[k], s = Math.min((h * u) / b.height, ((mob ? 0.8 : 0.4) * W * u) / b.width); return { x: (x - L) * u - (b.x + b.width / 2), y: (y - T) * u - (b.y + b.height / 2), scale: s, rotation: 0 }; };
    for (const k in mv) gsap.set(mv[k], { svgOrigin: `${bb[k].x + bb[k].width / 2} ${bb[k].y + bb[k].height / 2}`, x: 0, y: 0, scale: 1, rotation: 0 }); const d = rtl ? -1 : 1, X = (f: number) => (d > 0 ? f : 1 - f) * W;
    tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: tale, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: false } });
    tl.to('.hero-tx,.hero-l,.hero-r,.hero-s', { autoAlpha: 0, y: -40, duration: 0.45, stagger: 0.03 }, 0.05);
    const side = mob ? [0.5, 0.5, 0.5] : [0.72, 0.27, 0.72], cy = mob ? 0.31 : 0.54, big = (mob ? 0.36 : 0.62) * H; const order = ['blue', 'orange', 'green'];
    const park: Record<string, [number, number]> = { green: [X(-0.35), 1.15 * H], orange: [X(1.35), 1.15 * H] };
    for (const k of ['green', 'orange']) tl.to(mv[k], { ...to(k, ...park[k], big * 0.9), rotation: k === 'green' ? -18 * d : 18 * d, duration: 0.75 }, 0.2);
    order.forEach((k, i) => {
      const at = 0.2 + i * 1.5; tl!.to(stage, { backgroundColor: field[k], duration: 0.5, ease: 'none' }, at + 0.1);
      tl!.to(mv[k], { ...to(k, X(side[i]), cy * H, big), rotation: (i % 2 ? 4 : -4) * d, duration: 0.8 }, at).fromTo(`.b-${k}`, { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' }, at + 0.42).to(`.b-${k}`, { autoAlpha: 0, y: -46, duration: 0.3, ease: 'power2.in' }, at + 1.42);
      if (i < 2) tl!.to(mv[k], { ...to(k, X(i ? -0.35 : 0.5), (i ? 0.6 : -0.6) * H, big), duration: 0.75 }, at + 1.42);
    });
    const end = 0.2 + 3 * 1.5, tx = $('.b-all>div', tale).getBoundingClientRect(), room = tx.top - s0.top, hx = W / 2, hy = room * 0.54; // la maison se referme, plus petite, au-dessus du texte
    const hs = Math.min(0.62, (0.74 * room) / r.height); tl.to(stage, { backgroundColor: '#EDF4FC', duration: 0.6, ease: 'none' }, end);
    for (const q of ['blue', 'orange', 'green']) { const b = bb[q], cx = b.x + b.width / 2, c2 = b.y + b.height / 2; tl.to(mv[q], { x: (hx - L) * u + (cx - 415) * hs - cx, y: (hy - T) * u + (c2 - 306) * hs - c2, scale: hs, rotation: 0, duration: 0.85, ease: 'power3.inOut' }, end + (q === 'green' ? 0 : 0.05)); }
    tl.fromTo('.b-all', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out' }, end + 0.7).to({}, { duration: 0.45 });
  }
  function kill() { tl?.scrollTrigger?.kill(); tl?.kill(); tl = null; tale.classList.remove('live'); gsap.set([...Object.values(mv), $('.stage', tale), ...$$('.beat', tale), ...$$('.hero-tx,.hero-l,.hero-r,.hero-s', tale)], { clearProps: 'all' }); }
  let w = innerWidth, h = innerHeight; addEventListener('resize', () => { if (innerWidth !== w || Math.abs(innerHeight - h) > 160) { w = innerWidth; h = innerHeight; build(); } });
  document.addEventListener('ajaa:calm', build); (document.fonts?.ready ?? Promise.resolve()).then(build);
}
