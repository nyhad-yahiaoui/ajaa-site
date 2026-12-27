import gsap from 'gsap';
import { $$, isCalm } from './util';
/** Met en scène les dessins de Skit.astro. Une scène ne joue que lorsqu'elle est visible, se repose longtemps entre deux passages, et reste sur son image finale en mode calme. */
type TL = gsap.core.Timeline; type Q = (s: string) => Element[];
const HOLD = 4;

/** Le guide avance : il glisse d'un point à l'autre en levant les pieds. */
function walk(t: TL, el: Element, to: number, dur: number, at: number) {
  const L = [...el.querySelectorAll('.g-leg')], n = Math.max(2, Math.round(dur / 0.44) * 2) - 1, d = dur / (n + 1);
  t.to(el, { x: to, duration: dur, ease: 'sine.inOut' }, at).to(el, { y: -4, duration: d, repeat: n, yoyo: true, ease: 'sine.out' }, at);
  t.to(L[0], { y: -9, duration: d, repeat: n, yoyo: true, ease: 'sine.inOut' }, at); t.fromTo(L[1], { y: -9 }, { y: 0, duration: d, repeat: n - 1, yoyo: true, ease: 'sine.inOut', immediateRender: false }, at).set(L[1], { y: 0 }, at + dur);
}
const jump = (t: TL, el: Element, at: number, h = 14) => t.to(el, { y: -h, duration: 0.24, repeat: 3, yoyo: true, ease: 'power2.out' }, at);

const PLAY: Record<string, (t: TL, q: Q) => void> = {
  school(t, q) {
    const [m] = q('.m'), [gap] = q('.gap'), [ask] = q('.ask');
    t.set(m, { x: -196 }, 0).set(gap, { y: 90, opacity: 0 }, 0).set(q('.lit'), { fill: '#8A97BD' }, 0).set(q('.win-s'), { fill: '#FFE58A' }, 0);
    walk(t, m, -92, 1.8, 0.8); t.to(q('.win-s'), { fill: '#8A97BD', duration: 0.8 }, 1.6);
    t.set(ask, { x: -30 }, 0).to(ask, { opacity: 1, duration: 0.3 }, 2.8).to(ask, { opacity: 0, duration: 0.3 }, 4.2);
    t.to(gap, { y: 0, opacity: 1, duration: 0.9, ease: 'back.out(1.4)' }, 4); walk(t, m, 0, 1.8, 5.1); t.to(q('.lit'), { fill: '#FFE58A', duration: 0.6 }, 5.9); jump(t, m, 7.1, 10);
  },
  parents(t, q) {
    const [m] = q('.m'); t.set(q('.pa'), { x: -130 }, 0).set(q('.pb'), { x: 130 }, 0).set([...q('.wl'), ...q('.wr')], { scaleY: 0, transformOrigin: '50% 100%' }, 0).set(q('.floor'), { scaleX: 0, transformOrigin: '50% 50%' }, 0).set(q('.roof'), { y: -110, opacity: 0 }, 0).set(q('.heart'), { scale: 0, transformOrigin: '50% 60%' }, 0).set(q('.arm'), { opacity: 0 }, 0);
    t.to(q('.pa'), { x: 0, duration: 1.4, ease: 'power2.out' }, 0.7).to(q('.pb'), { x: 0, duration: 1.4, ease: 'power2.out' }, 0.9).to(q('.arm'), { opacity: 1, duration: 0.3 }, 2.1).to(q('.floor'), { scaleX: 1, duration: 0.7 }, 2.2);
    t.to(q('.wl'), { scaleY: 1, duration: 0.8, ease: 'power2.out' }, 2.8).to(q('.wr'), { scaleY: 1, duration: 0.8, ease: 'power2.out' }, 3.4).to(q('.roof'), { y: 0, opacity: 1, duration: 0.9, ease: 'bounce.out' }, 4.3).to(q('.heart'), { scale: 1, duration: 0.6, ease: 'back.out(2)' }, 5.3); jump(t, m, 5.4);
  },
  pace(t, q) {
    const M = [0, 1, 2].map((i) => q(`.m${i}`)[0]); t.set(M, { x: -320 }, 0).set(q('.fl'), { opacity: 0.25 }, 0);
    walk(t, M[0], 0, 2.6, 0.6); t.to(q('.f0'), { opacity: 1, duration: 0.3 }, 3.2); jump(t, M[0], 3.2, 8);
    walk(t, M[1], -210, 1.3, 0.6); walk(t, M[1], 0, 2.6, 3.2); t.to(q('.f1'), { opacity: 1, duration: 0.3 }, 5.8); jump(t, M[1], 5.8, 8);
    walk(t, M[2], 0, 7.2, 0.6); t.to(q('.f2'), { opacity: 1, duration: 0.3 }, 7.8); jump(t, M[2], 7.8, 8);
  },
  door(t, q) {
    const [m] = q('.m'); t.set(q('.leaf'), { scaleX: 0, svgOrigin: '304 204' }, 0).set(q('.shut'), { opacity: 1, scaleX: 1, svgOrigin: '304 204' }, 0).set(m, { opacity: 0, scale: 0.86, transformOrigin: '50% 100%' }, 0).set(q('.roof2'), { y: 14 }, 0).set(q('.pa'), { scaleY: 0.9, transformOrigin: '50% 100%' }, 0).set(q('.pb'), { x: 24 }, 0);
    t.to(q('.roof2'), { y: 0, duration: 0.9, ease: 'back.out(2)' }, 0.8).to(q('.pa'), { scaleY: 1, duration: 0.9, ease: 'back.out(2)' }, 0.8);
    t.to(q('.pb'), { x: 0, duration: 0.6 }, 2).to(m, { opacity: 1, duration: 0.3 }, 2.3).to(q('.shut'), { scaleX: 0, duration: 0.8, ease: 'power1.in' }, 2.4).set(q('.shut'), { opacity: 0 }, 3.2).to(q('.leaf'), { scaleX: 1, duration: 0.5, ease: 'power1.out' }, 3.2).to(m, { scale: 1, duration: 0.9, ease: 'power1.out' }, 3.5); jump(t, m, 4.5, 10);
  },
  calm(t, q) {
    t.set(q('.noise'), { opacity: 1 }, 0).set(q('.breath'), { scale: 0.7, transformOrigin: '50% 50%' }, 0).to(q('.noise'), { x: 3, duration: 0.12, repeat: 11, yoyo: true }, 0.5).to(q('.noise'), { opacity: 0, duration: 2.6 }, 1.8);
    for (let i = 0; i < 3; i++) { const a = 3.2 + i * 6; t.to(q('.breath'), { scale: 1, duration: 2.6, ease: 'sine.inOut' }, a).to(q('.m'), { scale: 1.035, transformOrigin: '50% 100%', duration: 2.6, ease: 'sine.inOut' }, a).to(q('.breath'), { scale: i < 2 ? 0.7 : 1, duration: 3.4, ease: 'sine.inOut' }, a + 2.6).to(q('.m'), { scale: 1, duration: 3.4, ease: 'sine.inOut' }, a + 2.6); }
  },
  volunteer(t, q) {
    t.set(q('.grow-p'), { scale: 0.12, svgOrigin: '190 128' }, 0).to(q('.can'), { rotation: 26, svgOrigin: '118 104', duration: 0.6, ease: 'sine.inOut' }, 0.7);
    for (let i = 0; i < 5; i++) t.set(q('.drops'), { y: 0, opacity: 1 }, 1.3 + i * 0.5).to(q('.drops'), { y: 16, opacity: 0, duration: 0.48, ease: 'power1.in' }, 1.31 + i * 0.5);
    t.to(q('.grow-p'), { scale: 1, duration: 2.6, ease: 'power1.out' }, 1.7).to(q('.can'), { rotation: 0, duration: 0.6, ease: 'sine.inOut' }, 4); jump(t, q('.m')[0], 4.5, 8);
  },
  join(t, q) {
    const b = q('.ball'), side = (x: number, a: number) => t.to(b, { x, duration: 0.8, ease: 'none' }, a).to(b, { y: 0, duration: 0.4, ease: 'power2.out' }, a).to(b, { y: 52, duration: 0.4, ease: 'power2.in' }, a + 0.4);
    t.set(b, { x: -30, y: 52 }, 0); side(40, 0.8); jumpOne(t, q('.m2')[0], 1.6); side(-30, 1.9); jumpOne(t, q('.m')[0], 2.7); side(40, 3); jumpOne(t, q('.m2')[0], 3.8); side(-30, 4.1); jumpOne(t, q('.m')[0], 4.9); t.to(b, { x: 0, y: 0, duration: 0.7, ease: 'power2.out' }, 5.2); jump(t, q('.m')[0], 5.3, 8); jump(t, q('.m2')[0], 5.4, 8);
  },
  donate(t, q) {
    t.set(q('.coin'), { y: -44, opacity: 0 }, 0).set(q('.lit'), { fill: '#8A97BD' }, 0).to(q('.coin'), { opacity: 1, y: 0, duration: 0.7, ease: 'bounce.out' }, 0.7).to(q('.coin'), { scaleX: 0.1, transformOrigin: '50% 50%', duration: 0.18, repeat: 3, yoyo: true }, 1.6).to(q('.coin'), { y: 46, opacity: 0, duration: 0.5, ease: 'power2.in' }, 2.5);
    t.to(q('.lit'), { fill: '#FFE58A', duration: 0.5 }, 3); jump(t, q('.m')[0], 3.1); t.set(q('.coin'), { y: 0 }, 5).to(q('.coin'), { opacity: 1, duration: 0.5 }, 5.1);
  },
  partner(t, q) {
    const L = [...q('.ml'), ...q('.m')], R = [...q('.mr'), ...q('.m2')]; t.set(L, { x: -34 }, 0).set(R, { x: 34 }, 0).set(q('.spark'), { opacity: 0, scale: 0.4, transformOrigin: '50% 100%' }, 0);
    walk(t, q('.m')[0], 0, 1.8, 0.8); t.to(q('.ml'), { x: 0, duration: 1.8, ease: 'sine.inOut' }, 0.8).to(R, { x: 0, duration: 1.8, ease: 'sine.inOut' }, 0.8).to(q('.spark'), { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(3)' }, 2.6); jump(t, q('.m')[0], 2.9, 8); jump(t, q('.m2')[0], 3, 8);
  },
  talk(t, q) {
    t.set([...q('.say'), ...q('.pic')], { opacity: 0 }, 0).to(q('.say'), { opacity: 1, duration: 0.3 }, 0.7).to(q('.words'), { opacity: 1, duration: 0.3 }, 0.9).to(q('.words'), { opacity: 0, duration: 0.3 }, 2.7);
    t.to(q('.dot'), { opacity: 1, duration: 0.3 }, 3).to(q('.dot'), { opacity: 0, duration: 0.3 }, 4.4).to(q('.pic'), { opacity: 1, duration: 0.3 }, 4.7).fromTo(q('.pic'), { scale: 0.5, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'back.out(2)', immediateRender: false }, 4.7); jump(t, q('.m2')[0], 5.3, 8);
  },
  repeat(t, q) {
    t.set([0, 1, 2].flatMap((i) => q(`.n${i}`)), { opacity: 0, y: 26 }, 0);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const a = 0.7 + r * 2.1 + i * 0.5; t.to(q(`.k${i}`), { y: 5, duration: 0.12, repeat: 1, yoyo: true }, a).to(q(`.n${i}`), { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, a); if (r < 2) t.to(q(`.n${i}`), { opacity: 0, duration: 0.3 }, a + 1.25).set(q(`.n${i}`), { y: 26 }, a + 1.58); }
    jump(t, q('.m')[0], 6.7, 6);
  },
  feel(t, q) {
    const W = [0, 1, 2, 3].map((i) => q(`.w${i}`)[0]), [m] = q('.m'), ring = (a: number) => t.to(q('.bell'), { rotation: 7, svgOrigin: '218 58', duration: 0.12, repeat: 7, yoyo: true, ease: 'sine.inOut' }, a); t.set(W, { opacity: 0 }, 0);
    ring(0.8); t.to(W[0], { opacity: 0.35, duration: 0.3 }, 0.9).to(W[0], { opacity: 0, duration: 0.4 }, 2);
    ring(3); W.forEach((w, i) => t.to(w, { opacity: 1, duration: 0.2 }, 3.1 + i * 0.16)); t.to(m, { x: -10, scaleY: 0.92, transformOrigin: '50% 100%', duration: 0.4, ease: 'power2.out' }, 3.5).to(m, { x: 0, scaleY: 1, duration: 0.8, ease: 'sine.inOut' }, 5.2);
  },
  support(t, q) {
    const [m] = q('.m'), [p] = q('.m2'), arm = q('.arm'); t.set(m, { x: -112, y: 44 }, 0).set(p, { x: -62, y: 22 }, 0).set(arm, { opacity: 0 }, 0);
    t.set(m, { x: -56, y: 44 }, 0).set(p, { x: -72, y: 22 }, 0).to(arm, { opacity: 1, duration: 0.3 }, 0.9);
    t.to(m, { y: 10, duration: 0.4, ease: 'power2.out' }, 1.4).to(m, { x: -40, duration: 0.7, ease: 'none' }, 1.4).to(m, { y: 22, duration: 0.3, ease: 'power2.in' }, 1.8).to(arm, { opacity: 0, duration: 0.3 }, 1.5);
    t.to(m, { x: 0, duration: 0.9, ease: 'sine.inOut' }, 2.6).to(m, { y: -12, duration: 0.45, ease: 'power2.out' }, 2.6).to(m, { y: 0, duration: 0.45, ease: 'power2.in' }, 3.05);
    t.to(p, { x: 0, duration: 1, ease: 'sine.inOut' }, 3.9).to(p, { y: 0, duration: 0.5, ease: 'power2.out' }, 3.9).to(arm, { opacity: 1, duration: 0.3 }, 5); jump(t, m, 5.3, 6);
  },
};
const jumpOne = (t: TL, el: Element, at: number) => t.to(el, { y: -9, duration: 0.16, repeat: 1, yoyo: true, ease: 'power2.out' }, at - 0.1);

export function initSkits() {
  const S = $$<SVGSVGElement>('[data-skit]').map((svg) => ({ svg, seen: false, t: null as TL | null }));
  const sync = (s: (typeof S)[number]) => {
    if (isCalm()) { s.t?.revert(); s.t = null; s.svg.dataset.state = 'still'; return; }
    if (!s.t && s.seen) { const w = s.svg.querySelector('.world')!, t = gsap.timeline({ repeat: -1 }); t.set(w, { opacity: 0 }, 0).to(w, { opacity: 1, duration: 0.5 }, 0.02); PLAY[s.svg.dataset.skit!](t, (q) => [...w.querySelectorAll(q)]); t.to(w, { opacity: 0, duration: 0.5 }, t.duration() + HOLD); s.t = t; }
    if (s.seen) s.t?.play(); else s.t?.pause(); s.svg.dataset.state = s.seen ? 'play' : 'pause';
  };
  const io = new IntersectionObserver((E) => E.forEach((e) => { const s = S.find((x) => x.svg === e.target)!; s.seen = e.isIntersecting; sync(s); }), { threshold: 0.25 });
  S.forEach((s) => io.observe(s.svg)); document.addEventListener('ajaa:calm', () => S.forEach(sync));
}
