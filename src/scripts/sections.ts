import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { animate, hover } from 'motion';
import { $, $$, UI, emit, isCalm, rtl } from './util';
import { openActivity } from './sheet';
gsap.registerPlugin(ScrollTrigger);

/** Frise : épinglée et parcourue par le défilement sur grand écran, empilée ailleurs. Renvoie une fonction d'annulation. */
export function initTimeline() {
  const tl = $('#tl'), track = $('.tl-track'); const mm = gsap.matchMedia(); tl.classList.add('stack');
  mm.add('(min-width: 901px) and (min-height: 560px)', () => {
    tl.classList.remove('stack'); const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const t = gsap.to(track, { x: () => (rtl ? 1 : -1) * dist(), ease: 'none', scrollTrigger: { trigger: tl, start: 'center center', end: () => '+=' + dist() * 1.15, pin: true, scrub: 0.6, invalidateOnRefresh: true } });
    $$('.tl-c').forEach((c, i) => { if (i > 1) gsap.from(c, { x: rtl ? -190 : 190, rotation: rtl ? -5 : 5, ease: 'back.out(1.3)', scrollTrigger: { trigger: c, containerAnimation: t, start: rtl ? 'right 4%' : 'left 96%', end: rtl ? 'right 38%' : 'left 62%', scrub: true } }); });
    return () => tl.classList.add('stack');
  });
  return () => { mm.revert(); tl.classList.add('stack'); };
}
export function initParallax() {
  const o = { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true }; const a = [gsap.to('.far', { y: 130, ease: 'none', scrollTrigger: o }), gsap.to('.mid', { y: 70, ease: 'none', scrollTrigger: o }), gsap.to('.hero-house', { y: -60, ease: 'none', scrollTrigger: o })];
  return () => a.forEach((x) => { x.scrollTrigger?.kill(); x.revert(); });
}

export function initActivities() {
  $$('[data-open]').forEach((b) => b.addEventListener('click', () => { openActivity(b.dataset.open!, $('.tile-n', b).textContent!); }));
  $$('[data-filter]').forEach((b) => b.addEventListener('click', () => { const f = b.dataset.filter!; $$('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); const vis: HTMLElement[] = []; $$('.tile').forEach((t) => { const on = f === 'all' || t.dataset.programs!.split(' ').includes(f); t.classList.toggle('off', !on); if (on) vis.push(t); }); if (!isCalm()) vis.forEach((t, i) => animate(t, { scale: [0.86, 1], opacity: [0.2, 1] }, { type: 'spring', stiffness: 340, damping: 22, delay: i * 0.04 })); ScrollTrigger.refresh(); }));
}
export function initCommunity() {
  const q = $$('#voices blockquote'); let i = 0; $('[data-voice]').addEventListener('click', () => { q[i].classList.remove('on'); i = (i + 1) % q.length; q[i].classList.add('on'); $('#live').textContent = q[i].textContent; });
  hover('.passions li', (el) => { if (isCalm()) return; animate(el, { rotate: [0, -5, 4, 0], scale: [1, 1.12, 1] }, { duration: 0.5 }); });
}
export function initMix() {
  const S = $$<HTMLInputElement>('[data-sense]'), blob = $('#blob'), N = S.length, val = S.map((s) => +s.value); const NS = 'http://www.w3.org/2000/svg';
  const dots = S.map(() => $('#dots').appendChild(document.createElementNS(NS, 'circle'))); dots.forEach((d) => d.setAttribute('r', '7'));
  S.forEach((s, i) => { const t = $('#sl').appendChild(document.createElementNS(NS, 'text')), a = (i / N) * Math.PI * 2 - Math.PI / 2; t.textContent = UI.senses[s.dataset.sense!].name; t.setAttribute('x', String(Math.cos(a) * 158)); t.setAttribute('y', String(Math.sin(a) * 164 + 4)); });
  const pt = (i: number) => { const a = (i / N) * Math.PI * 2 - Math.PI / 2, r = 34 + val[i] * 1.12; return [Math.cos(a) * r, Math.sin(a) * r]; };
  const draw = () => { const p = S.map((_, i) => pt(i)); let d = `M${p[0]}`; for (let i = 0; i < N; i++) { const a = p[(i - 1 + N) % N], b = p[i], c = p[(i + 1) % N], e = p[(i + 2) % N], k = 0.19; d += `C${b[0] + (c[0] - a[0]) * k} ${b[1] + (c[1] - a[1]) * k} ${c[0] - (e[0] - b[0]) * k} ${c[1] - (e[1] - b[1]) * k} ${c[0]} ${c[1]}`; dots[i].setAttribute('cx', String(b[0])); dots[i].setAttribute('cy', String(b[1])); } blob.setAttribute('d', d + 'Z'); };
  const desc = (i: number) => { const v = +S[i].value, o = UI.senses[S[i].dataset.sense!], t = v < 34 ? o.low : v > 66 ? o.high : o.mid; $(`#d-${S[i].dataset.sense}`).textContent = t; S[i].setAttribute('aria-valuetext', t); };
  S.forEach((s, i) => { desc(i); s.addEventListener('input', () => { val[i] = +s.value; desc(i); draw(); }); });
  $('#shuffle').addEventListener('click', () => { const to = S.map(() => Math.round(Math.random() * 100)); S.forEach((s, i) => { s.value = String(to[i]); desc(i); }); gsap.to(val, { ...Object.fromEntries(to.entries()), duration: isCalm() ? 0 : 0.9, ease: 'elastic.out(1,.55)', onUpdate: draw, onComplete: draw }); }); draw();
}
export function initAdapt() {
  const a = $('#adapt'), B = $$('[data-fix]');
  B.forEach((b) => b.addEventListener('click', () => { const o = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(o)); a.classList.toggle('has-' + b.dataset.fix, o); const n = B.filter((x) => x.getAttribute('aria-checked') === 'true').length; a.dataset.n = String(n); $('.adapt-state').textContent = UI.roomStates[n]; }));
  // Avant / après : tout d'un coup ; chaque geste reste réglable séparément
  const A = $$('[data-all]'); const mark = () => A.forEach((x) => x.setAttribute('aria-pressed', String(a.dataset.n === (x.dataset.all === '1' ? '4' : '0')))); B.forEach((b) => b.addEventListener('click', mark));
  A.forEach((x) => x.addEventListener('click', () => B.filter((b) => b.getAttribute('aria-checked') !== String(x.dataset.all === '1')).forEach((b) => b.click())));
}
export function initCensus() {
  const w = $('#waffle'); $$('.legend li', w).forEach((l) => { const f = (o: boolean) => { w.classList.toggle('focus', o); $$('.w', w).forEach((p) => p.classList.toggle('hi', o && p.dataset.k === l.dataset.k)); }; l.addEventListener('pointerenter', () => f(true)); l.addEventListener('pointerleave', () => f(false)); });
  const T = $$('[role=tab]'); const sel = (i: number, focus = false) => T.forEach((t, j) => { const o = i === j; t.setAttribute('aria-selected', String(o)); t.tabIndex = o ? 0 : -1; const p = $('#' + t.getAttribute('aria-controls')); p.hidden = !o; if (o) { if (focus) t.focus(); if (!isCalm()) gsap.from($$('.bar', p), { width: 0, duration: 0.8, stagger: 0.05, ease: 'power3.out', clearProps: 'width' }); } });
  T.forEach((t, i) => { t.addEventListener('click', () => sel(i)); t.addEventListener('keydown', (e) => { const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) { e.preventDefault(); sel((i + (rtl ? -k : k) + T.length) % T.length, true); } }); });
  if (!isCalm()) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); gsap.from($$('.w', w), { opacity: 0, scale: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(2)', stagger: 0.009, clearProps: 'opacity' }); } }, { threshold: 0.25 }).observe($('svg', w));
}
export function initSupport() {
  const drop = $('#drop'), svg = $('#sup-svg'), W = $$('[data-way]');
  W.forEach((b) => b.addEventListener('click', () => { W.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); drop.style.fill = b.style.getPropertyValue('--bg'); drop.style.opacity = '1'; const s = $<HTMLSelectElement>('#f-subject'); s.value = b.dataset.subject!;
    const done = () => { svg.classList.add('full'); $('.sup-state').textContent = UI.placed; emit('placed'); }; $('.cal').hidden = b.dataset.way !== 'calendar'; $<HTMLAnchorElement>('#sup-cta').href = b.dataset.way === 'calendar' && document.querySelector('#grow') ? '#grow' : '#contact';
    if (isCalm()) { gsap.set(drop, { x: 0, y: 0, scale: 1, rotation: 0 }); return done(); }
    const f = $('svg', b).getBoundingClientRect(), t = svg.getBoundingClientRect(), u = 420 / t.width / 1.5; svg.classList.remove('full');
    gsap.fromTo(drop, { x: (f.left - t.left - t.width * 0.42) * u, y: (f.top - t.top - t.height * 0.66) * u, scale: 0.4, rotation: rtl ? 60 : -60 }, { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.95, ease: 'power3.inOut', onComplete: () => { done(); gsap.fromTo(svg, { scaleY: 0.96 }, { scaleY: 1, transformOrigin: '50% 100%', duration: 0.7, ease: 'elastic.out(1,.4)' }); } }); }));
}
export function initForm() {
  const form = $<HTMLFormElement>('#form'), msg = $('.form-msg'), T = UI.form; const F = (n: string) => form.elements.namedItem(n) as HTMLInputElement;
  const rules: [string, string, (v: string) => boolean][] = [['name', T.errName, (v) => v.trim().length > 1], ['email', T.errEmail, (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())], ['message', T.errMessage, (v) => v.trim().length >= 10]];
  const check = ([n, e, ok]: (typeof rules)[0]) => { const v = ok(F(n).value); F(n).setAttribute('aria-invalid', String(!v)); $(`#e-${n}`).textContent = v ? '' : e; return v; };
  rules.forEach((r) => F(r[0]).addEventListener('input', () => { if (F(r[0]).getAttribute('aria-invalid') === 'true') check(r); }));
  form.addEventListener('submit', async (e) => { e.preventDefault(); msg.textContent = ''; const bad = rules.filter((r) => !check(r)); if (bad.length) { F(bad[0][0]).focus(); return; }
    const b = $<HTMLButtonElement>('[type=submit]', form); b.disabled = true; b.textContent = T.sending; const data = new URLSearchParams(new FormData(form) as unknown as Record<string, string>);
    try { const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: data }); if (!r.ok) throw new Error(String(r.status)); msg.textContent = T.ok; msg.parentElement!.classList.add('sent'); form.reset(); }
    catch { const p = document.createElement('p'), a = document.createElement('a'); p.textContent = T.fail; a.className = 'btn'; a.textContent = T.mail; a.href = `mailto:${UI.email}?subject=${encodeURIComponent(F('subject').value)}&body=${encodeURIComponent(`${F('message').value}\n\n${F('name').value}\n${F('email').value}\n${F('phone').value}`)}`; msg.replaceChildren(p, a); }
    b.disabled = false; b.textContent = T.send; });
}
export function initGrow() {
  const g = document.querySelector<HTMLElement>('#grow'); if (!g) return; // section absente tant que la vente n'est pas ouverte
  const B = $$('.calb', g), go = $<HTMLButtonElement>('#grow-order'), out = $('.grow-state', g), G = UI.grow;
  B.forEach((b) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); const n = B.filter((x) => x.getAttribute('aria-pressed') === 'true').length; g.dataset.n = String(n); go.disabled = !n; out.textContent = [G.none, G.one, G.two, G.three][Math.min(n, 3)]; emit('grown', n); }));
  go.addEventListener('click', () => { const pick = B.filter((x) => x.getAttribute('aria-pressed') === 'true').map((x) => '- ' + x.dataset.cal).join('\n'); const m = $<HTMLTextAreaElement>('#f-message'); $<HTMLSelectElement>('#f-subject').value = g.dataset.subject!; const kept = m.dataset.order && m.value.startsWith(m.dataset.order) ? m.value.slice(m.dataset.order.length) : m.value ? '\n\n' + m.value : '\n'; const order = `${g.dataset.msg}\n${pick}`; m.value = order + kept; m.dataset.order = order; $('#form').scrollIntoView({ block: 'center', behavior: isCalm() ? 'auto' : 'smooth' }); $('#f-name').focus({ preventScroll: true }); });
}
