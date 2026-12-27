import { animate } from 'motion';
import { ROOM_ORDER, type RoomId } from '../data/plan';
import { $, $$, emit, isCalm, on } from './util';
import { openPhoto } from './sheet';
import type { ModelApi } from './model3d';

export function initSpaces() {
  // Le chemin jusqu'à la porte
  const steps = $$<HTMLButtonElement>('.appr-steps button'), figs = $$('.appr-view figure');
  steps.forEach((b, i) => b.addEventListener('click', () => { steps.forEach((x, j) => x.setAttribute('aria-pressed', String(i === j))); figs.forEach((f, j) => { f.classList.toggle('on', i === j); f.classList.toggle('past', j < i); }); }));

  const expo = $('#expo'); let cur: RoomId = 'sensory', model: ModelApi | null = null, loading = false;
  const names = Object.fromEntries($$('[data-pick]').map((b) => [b.dataset.pick, b.textContent!.trim()])) as Record<RoomId, string>;
  function select(r: RoomId, from = '') {
    const changed = r !== cur; cur = r;
    $$('[data-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === r)));
    $$('.hot').forEach((h) => { h.classList.toggle('on', h.dataset.roomId === r); h.setAttribute('aria-pressed', String(h.dataset.roomId === r)); });
    $('.v-plan svg').classList.add('has');
    $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== r; });
    const b = $(`[data-pick=${r}]`), list = b.closest('ul')!; if (list.scrollWidth > list.clientWidth) { const d = b.getBoundingClientRect().left - list.getBoundingClientRect().left - 20; list.scrollBy({ left: d, behavior: isCalm() ? 'auto' : 'smooth' }); }
    if (changed && !isCalm()) animate($(`[data-panel=${r}]`), { opacity: [0.3, 1], y: [14, 0] }, { type: 'spring', stiffness: 320, damping: 28 });
    model?.select(r);
    if (from) emit('dari', { mood: r === 'crisis' ? 'quiet' : r === 'sensory' ? 'oh' : 'happy', ms: 1500 });
  }
  $$('[data-pick]').forEach((b) => b.addEventListener('click', () => select(b.dataset.pick as RoomId, 'list')));
  $$<SVGGElement>('.hot').forEach((h) => { const f = () => select(h.dataset.roomId as RoomId, 'map'); h.addEventListener('click', f); h.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); });
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => { const n = ROOM_ORDER.length, r = ROOM_ORDER[(ROOM_ORDER.indexOf(cur) + Number(b.dataset.go) + n) % n]; select(r, 'nav'); $(`[data-panel=${r}] [data-go="${b.dataset.go}"]`).focus({ preventScroll: true }); }));
  $$('[data-photo]').forEach((b) => b.addEventListener('click', () => openPhoto($('img', b) as HTMLImageElement)));

  async function mode(m: string) {
    expo.dataset.mode = m; $$('.modes button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
    if (m !== 'model') { model?.pause(true); return; }
    if (model) { model.pause(false); return; } if (loading) return; loading = true;
    try { const { createModel } = await import('./model3d'); model = await createModel($('#model'), names, (r) => select(r, 'model')); $('.v-model').classList.add('ready'); model.select(cur, true); if (expo.dataset.mode !== 'model') model.pause(true); }
    catch (e) { console.warn('Maquette 3D indisponible', e); const p = $('.v-msg'); p.textContent = p.dataset.fail!; }
  }
  $$('.modes button').forEach((b) => b.addEventListener('click', () => mode(b.dataset.mode!)));
  $$('[data-z]').forEach((b) => b.addEventListener('click', () => model?.zoom(b.dataset.z as 'in')));
  select('sensory');
  // La maquette ne se charge qu'à l'approche de la section
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (expo.dataset.mode === 'axo') mode('model'); } }, { rootMargin: '700px' }).observe(expo);

  on<RoomId>('goto', (r) => { select(r, 'link'); expo.scrollIntoView({ block: 'start', behavior: isCalm() ? 'auto' : 'smooth' }); });
  const spot = $('#spot-sens'), sw = $('.switch', spot); sw.addEventListener('click', () => { const o = spot.classList.toggle('on'); sw.setAttribute('aria-checked', String(o)); emit('dari', { mood: 'oh', ms: 1400 }); });
}
