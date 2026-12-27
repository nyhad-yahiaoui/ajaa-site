import { ROOMS, ROOM_ORDER, type RoomId } from '../data/plan';
import { iso } from '../lib/iso';
import { $, $$, isCalm, press, say } from './util';
import { initWalker } from './walker';
import { openPhoto, closeBox } from './box';
import type { ModelApi } from './model3d';
export function initHouse(svg: SVGSVGElement) {
  const box = svg.parentElement as HTMLElement; const pick = !!document.querySelector('#fiche');
  const pan = (u: number, smooth = false) => { const over = box.scrollWidth - box.clientWidth; if (over > 4) box.scrollTo({ left: (u / 1330) * box.scrollWidth - box.clientWidth / 2, behavior: smooth && !isCalm() ? 'smooth' : 'auto' }); };
  const stage = document.querySelector<HTMLElement>('#expo .vue') ?? svg;
  const walker = initWalker(stage, (u) => { if (pick) pan(u); });
  const mark = (id: string | null, cls: string) => $$('[data-floor]', stage).forEach((f) => f.classList.toggle(cls, f.dataset.floor === id));
  $$('[data-room]', stage).forEach((a) => { a.addEventListener('pointerenter', () => mark(a.dataset.room!, 'hi')); a.addEventListener('pointerleave', () => mark(null, 'hi')); a.addEventListener('focus', () => mark(a.dataset.room!, 'hi')); a.addEventListener('blur', () => mark(null, 'hi')); });
  if (!pick) return;
  const S = $$('[data-sheet]'), B = $$('[data-pick]'), H = $$('[data-room]', stage); let cur: RoomId = 'sensory', model: ModelApi | null = null, loading = false;
  const expo = $('#expo'), M = $$('[data-mode]', expo), names = Object.fromEntries(B.map((b) => [b.dataset.pick, b.textContent!.trim()])) as Record<RoomId, string>;
  function select(id: RoomId, how: 'first' | 'user' = 'user') {
    cur = id; mark(id, 'on'); S.forEach((s) => s.classList.toggle('on', s.dataset.sheet === id)); press(B, $(`[data-pick=${id}]`)); H.forEach((a) => a.setAttribute('aria-pressed', String(a.dataset.room === id))); svg.dataset.cur = id; model?.select(id, how === 'first');
    if (how === 'user') { walker.to(id); history.replaceState(null, '', '#' + id); say($('h2', $(`[data-sheet=${id}]`)).textContent!); }
  }
  const step = (n: number) => select(ROOM_ORDER[(ROOM_ORDER.indexOf(cur) + n + ROOM_ORDER.length) % ROOM_ORDER.length]);
  H.forEach((a) => { a.addEventListener('click', (e) => { e.preventDefault(); select(a.dataset.room as RoomId); }); a.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); select(a.dataset.room as RoomId); } }); });
  B.forEach((b) => b.addEventListener('click', () => { select(b.dataset.pick as RoomId); const r = stage.getBoundingClientRect(); if (r.bottom < 200 || r.top > innerHeight) $('#expo').scrollIntoView({ behavior: isCalm() ? 'auto' : 'smooth' }); }));
  $$('[data-step]').forEach((b) => b.addEventListener('click', () => step(+b.dataset.step!)));
  document.addEventListener('click', (e) => { const a = (e.target as Element).closest<HTMLElement>('[data-goto]'); if (!a) return; e.preventDefault(); closeBox(); select(a.dataset.goto as RoomId); expo.scrollIntoView({ behavior: isCalm() ? 'auto' : 'smooth' }); $('h2', $(`[data-sheet=${cur}]`)).focus({ preventScroll: true }); });
  $$('[data-photo]', expo).forEach((b) => b.addEventListener('click', () => openPhoto($<HTMLImageElement>('img', b))));

  /** Trois vues de la même maison : maquette à tourner, dessin, plan. */
  async function mode(m: string) {
    expo.dataset.view = m; press(M, $(`[data-mode=${m}]`)); model?.pause(m !== 'model'); if (m === 'axo') pan(iso(...ROOMS[cur].anchor)[0]);
    if (m !== 'model' || model || loading) return; loading = true;
    try { model = await (await import('./model3d')).createModel($('#model'), names, (r) => select(r)); expo.classList.add('ready'); model.select(cur, true); model.pause(expo.dataset.view !== 'model'); }
    catch (e) { console.warn('Maquette 3D indisponible', e); const p = $('.v-msg'); p.textContent = p.dataset.fail!; $('#model').replaceChildren(); }
  }
  M.forEach((b) => b.addEventListener('click', () => mode(b.dataset.mode!))); $$('[data-z]').forEach((b) => b.addEventListener('click', () => model?.zoom(b.dataset.z as 'in')));
  const from = location.hash.slice(1) as RoomId; select(ROOM_ORDER.includes(from) ? from : 'sensory', 'first'); if (ROOM_ORDER.includes(from)) { walker.to(from, true); requestAnimationFrame(() => scrollTo(0, 0)); } else pan(700);
}
