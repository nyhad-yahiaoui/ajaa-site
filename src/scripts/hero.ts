import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { $, $$, UI, isCalm, root, store } from './util';
import { hop, wave, setMood } from './dari';
gsap.registerPlugin(Draggable);
type Key = 'blue' | 'orange' | 'green' | 'house';
const OUT = { blue: { x: 0, y: -46 }, orange: { x: 46, y: 20 }, green: { x: -46, y: 20 } } as const;

export function initHero() {
  const hero = $('#home'), house = $('#house'), dari = $('#hero-dari'), box = $('#meaning'), found = $('#found');
  const P = { blue: $('.pc-blue', house), orange: $('.pc-orange', house), green: $('.pc-green', house) };
  const all = Object.values(P), seen = new Set<string>(); const intro0 = box.innerHTML; let tl: gsap.core.Timeline | null = null, cur: Key | null = null;

  const settle = (d = 0.7) => gsap.to(all, { x: 0, y: 0, rotation: 0, scale: 1, duration: isCalm() ? 0 : d, ease: 'elastic.out(1,.6)', overwrite: true });
  function pick(k: Key | null) {
    if (tl?.isActive()) tl.progress(1);
    cur = k; $$('.key').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === k)));
    house.classList.toggle('picked', !!k && k !== 'house'); all.forEach((p) => p.classList.toggle('on', p === P[k as 'blue'])); all.forEach((p) => p.classList.toggle('awake', p === P[k as 'blue']));
    if (!k) { box.innerHTML = intro0; delete box.dataset.k; settle(); return; }
    box.dataset.k = k; box.replaceChildren(Object.assign(document.createElement('h2'), { textContent: UI.meanings[k].name }), Object.assign(document.createElement('p'), { textContent: UI.meanings[k].text }));
    const d = isCalm() ? 0 : 0.75;
    for (const n of ['blue', 'orange', 'green'] as const) gsap.to(P[n], { ...(n === k ? OUT[n] : { x: 0, y: 0 }), rotation: 0, scale: 1, duration: d, ease: 'elastic.out(1,.6)', overwrite: true });
    dari.style.setProperty('--knob', { blue: '#5C8CF0', orange: '#F07F31', green: '#38AC50', house: '#FFD27A' }[k]);
    if (k !== 'house') seen.add(k); $$('.key').forEach((b) => b.classList.toggle('seen', seen.has(b.dataset.key!)));
    if (k === 'house' && !isCalm()) gsap.fromTo(house, { scale: 0.94 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1,.45)' });
    if (seen.size) found.textContent = UI.found[seen.size - 1];
    if (seen.size === 3 && !hero.classList.contains('lit')) { hero.classList.add('lit'); setTimeout(() => { setMood(dari, 'joy'); hop(dari, 40); wave(dari); if (k !== 'house') setTimeout(() => cur === k && pick('house'), isCalm() ? 2500 : 3600); }, 500); }
    else { setMood(dari, k === 'house' ? 'joy' : 'oh'); setTimeout(() => setMood(dari, 'happy'), 1300); }
  }
  $$('.key').forEach((b) => b.addEventListener('click', () => pick(cur === b.dataset.key ? null : (b.dataset.key as Key))));

  // Les pièces se déplacent et reviennent toujours à leur place
  Draggable.create(all, { type: 'x,y', allowContextMenu: true, minimumMovement: 5, zIndexBoost: false, onPress() { (this.target as Element).classList.add('awake'); }, onRelease() { (this.target as Element).classList.remove('awake'); },
    onClick() { const k = (this.target as SVGGElement).dataset.piece as Key; pick(cur === k ? null : k); }, onDragEnd() { settle(1.1); if (!isCalm()) { setMood(dari, 'oh'); setTimeout(() => setMood(dari, 'happy'), 900); } } });

  function play() {
    if (isCalm()) { root.classList.remove('intro'); return; }
    pick(null); hero.classList.remove('lit'); root.classList.add('intro'); scrollTo(0, 0);
    const W = innerWidth, mob = W < 900, u = 830 / house.getBoundingClientRect().width; // unités du SVG par pixel
    const b = house.getBoundingClientRect(), cx = (W / 2 - (b.left + b.width / 2)) * u, eyes = $$('.pc-eyes', house), lids = $$('.pc-lids', house);
    const sx = (mob ? 0.34 : 0.33) * W * u, sy = innerHeight * u;
    gsap.set('.hero-text,.keys,.hint,.nav,.hero-dari', { clearProps: 'opacity' });
    tl = gsap.timeline({ onComplete: end });
    tl.set(eyes, { opacity: 1 }, 0).set('.skip-intro', { display: 'inline-flex' }, 0)
      .set([$('.hero-text'), $('.keys'), $('.hint'), $('.nav')], { opacity: 0 }, 0).set(dari, { opacity: 0, y: 90 }, 0)
      .fromTo(P.blue, { x: cx - sx * 0.1, y: -sy * 0.95, rotation: -24, scale: 0.9 }, { y: -sy * 0.06, x: cx * 0.8, rotation: 9, duration: 1.1, ease: 'power3.out' }, 0) // curieuse : arrive de haut et regarde autour
      .fromTo(P.green, { x: cx - sx * 1.9, y: sy * 0.12, rotation: 0, scale: 0.92 }, { x: cx * 0.8 - sx * 0.55, y: sy * 0.1, duration: 1.5, ease: 'power2.out' }, 0.15) // posée : glisse sans se presser
      .fromTo(P.orange, { x: cx + sx * 1.9, y: sy * 0.1, rotation: 0, scale: 0.92 }, { x: cx * 0.8 + sx * 0.55, y: sy * 0.06, duration: 1.1, ease: 'power1.out' }, 0.35) // énergique : rebondit
      .to(P.orange, { keyframes: { y: [sy * 0.06, -sy * 0.12, sy * 0.06, -sy * 0.04, sy * 0.06] }, duration: 1.1, ease: 'sine.inOut' }, 0.35).to(P.orange, { rotation: 12, duration: 0.5 }, 0.5)
      .to($$('.pc-blue .pc-pupil', house), { x: -11, y: 9, duration: 0.25 }, 1.3).to($$('.pc-green .pc-pupil', house), { x: 9, y: -9, duration: 0.25 }, 1.45).to($$('.pc-blue .pc-pupil', house), { x: 9, y: 9, duration: 0.25 }, 1.85).to($$('.pc-orange .pc-pupil', house), { x: -13, y: -4, duration: 0.25 }, 1.75)
      .to(lids, { transformOrigin: '50% 50%', scaleY: 0.1, duration: 0.08, yoyo: true, repeat: 1, stagger: 0.06 }, 2.1)
      .to(P.green, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.75, ease: 'back.inOut(1.3)' }, 2.62)
      .to(P.orange, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.7, ease: 'back.inOut(1.5)' }, 2.3)
      .to(P.blue, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.75, ease: 'back.in(1.5)' }, 2.95)
      .addLabel('click', 3.7).to(house, { scaleY: 0.93, scaleX: 1.04, transformOrigin: '50% 100%', duration: 0.1 }, 'click').to(house, { scaleY: 1, scaleX: 1, duration: 0.9, ease: 'elastic.out(1.1,.38)' }, 'click+=.1')
      .to(eyes, { opacity: 0, duration: 0.3 }, 'click+=.3').from('.sun', { y: 200, duration: 1.3, ease: 'power3.out' }, 'click-=.4')
      .call(() => root.classList.remove('intro'), undefined, 'click+=.35')
      .to(dari, { opacity: 1, y: 0, duration: 0.7, ease: 'back.out(2)' }, 'click+=.45').call(() => { wave(dari); }, undefined, 'click+=1')
      .to([$('.hero-text'), $('.nav')], { opacity: 1, duration: 0.6 }, 'click+=.45').from('.tag-l', { yPercent: 50, stagger: 0.14, duration: 0.8, ease: 'power3.out' }, 'click+=.45').to(['.keys', '.hint'], { opacity: 1, duration: 0.5 }, 'click+=.9');
  }
  function end() {
    root.classList.remove('intro'); store.set('ajaa-intro', '1', sessionStorage); $('.skip-intro').style.display = 'none';
    gsap.set($$('.pc-eyes,.pc-pupil', house), { clearProps: 'all' }); gsap.set(['.hero-text', '.keys', '.hint', '.nav', dari, '.tag-l', '.sun', house], { clearProps: 'all' }); gsap.set(all, { x: 0, y: 0, rotation: 0, scale: 1 });
  }
  $('.skip-intro').addEventListener('click', () => { tl?.progress(1); $<HTMLElement>('.hero-act .btn').focus({ preventScroll: true }); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && tl?.isActive()) tl.progress(1); });
  addEventListener('wheel', () => { if (tl?.isActive()) tl.timeScale(4); }, { passive: true });
  $('.replay').addEventListener('click', play);
  if (root.classList.contains('intro')) play();
}

/** Le dernier geste : les trois pièces se rejoignent au bout de la page. */
export function initFinale() {
  const logo = $('#fin-logo'), dari = $('#fin-dari'); let busy = false;
  const go = () => {
    if (isCalm() || busy) return; busy = true;
    gsap.timeline({ onComplete: () => { busy = false; } }).set(dari, { yPercent: 85 })
      .fromTo($('.pc-blue', logo), { y: -420, rotation: -30 }, { y: 0, rotation: 0, duration: 1.1, ease: 'back.out(1.2)' }, 0.75).fromTo($('.pc-green', logo), { x: -620, rotation: -14 }, { x: 0, rotation: 0, duration: 1.1, ease: 'back.out(1.1)' }, 0).fromTo($('.pc-orange', logo), { x: 620, rotation: 14 }, { x: 0, rotation: 0, duration: 1.1, ease: 'back.out(1.1)' }, 0.3)
      .to(logo, { scaleY: 0.95, scaleX: 1.03, transformOrigin: '50% 100%', duration: 0.1 }, 1.6).to(logo, { scale: 1, scaleX: 1, scaleY: 1, duration: 0.8, ease: 'elastic.out(1,.4)' }).to(dari, { yPercent: 0, duration: 0.6, ease: 'back.out(2)' }, 1.8).call(() => { setMood(dari, 'joy'); wave(dari, 4); setTimeout(() => setMood(dari, 'happy'), 2600); });
  };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); go(); } }, { threshold: 0.45 }).observe($('.fin-stage'));
  $('#fin-again').addEventListener('click', go);
}
