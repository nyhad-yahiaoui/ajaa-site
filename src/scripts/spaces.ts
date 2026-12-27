import { ROOM_ORDER, type RoomId } from '../data/plan';
import { $, $$, clamp, isCalm, mix, nudge, on, smooth, whileVisible } from './util';
import { openPhoto } from './sheet';
import type { ModelApi } from './model3d';

export function initSpaces() {
  const expo = $('#expo'); let cur: RoomId = 'sensory', model: ModelApi | null = null, loading = false;
  const names = Object.fromEntries($$('[data-pick]').map((b) => [b.dataset.pick, b.textContent!.trim()])) as Record<RoomId, string>;
  function select(r: RoomId) {
    const changed = r !== cur; cur = r;
    $$('[data-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === r)));
    $$('.hot').forEach((h) => { h.classList.toggle('on', h.dataset.roomId === r); h.setAttribute('aria-pressed', String(h.dataset.roomId === r)); });
    $('.v-plan svg').classList.add('has');
    $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== r; });
    const b = $(`[data-pick=${r}]`), list = b.closest('ul')!; if (list.scrollWidth > list.clientWidth) { const d = b.getBoundingClientRect().left - list.getBoundingClientRect().left - 20; list.scrollBy({ left: d, behavior: isCalm() ? 'auto' : 'smooth' }); }
    if (changed) nudge($(`[data-panel=${r}]`), [{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }]);
    model?.select(r);
  }
  $$('[data-pick]').forEach((b) => b.addEventListener('click', () => select(b.dataset.pick as RoomId)));
  $$<SVGGElement>('.hot').forEach((h) => { const f = () => select(h.dataset.roomId as RoomId); h.addEventListener('click', f); h.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); });
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => { const n = ROOM_ORDER.length, r = ROOM_ORDER[(ROOM_ORDER.indexOf(cur) + Number(b.dataset.go) + n) % n]; select(r); $(`[data-panel=${r}] [data-go="${b.dataset.go}"]`).focus({ preventScroll: true }); }));
  $$('[data-photo]').forEach((b) => b.addEventListener('click', () => openPhoto($('img', b) as HTMLImageElement)));

  async function mode(m: string) {
    expo.dataset.mode = m; $$('.modes button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
    if (m !== 'model') { model?.pause(true); return; }
    if (model) { model.pause(false); return; } if (loading) return; loading = true;
    try { const { createModel } = await import('./model3d'); model = await createModel($('#model'), names, (r) => select(r)); $('.v-model').classList.add('ready'); model.select(cur, true); if (expo.dataset.mode !== 'model') model.pause(true); }
    catch (e) { console.warn('Maquette 3D indisponible', e); const p = $('.v-msg'); p.textContent = p.dataset.fail!; }
  }
  $$('.modes button').forEach((b) => b.addEventListener('click', () => mode(b.dataset.mode!)));
  $$('[data-z]').forEach((b) => b.addEventListener('click', () => model?.zoom(b.dataset.z as 'in')));
  select('sensory');
  // La maquette ne se charge qu'à l'approche de la section
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (expo.dataset.mode === 'axo') mode('model'); } }, { rootMargin: '700px' }).observe(expo);

  on<RoomId>('goto', (r) => { select(r); expo.scrollIntoView({ block: 'start', behavior: isCalm() ? 'auto' : 'smooth' }); });
  initLights();
}
/** Une pièce, deux lumières : la souris, le doigt ou le clavier déplacent la limite ; la photo s'élargit jusqu'aux bords en arrivant à l'écran. */
function initLights() {
  const box = $('#lights'), r = $<HTMLInputElement>('input', box); let x = 50;
  box.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { const b = box.getBoundingClientRect(); r.value = String(clamp((e.clientX - b.left) / b.width) * 100); } });
  whileVisible(box, () => {
    const calm = isCalm(), q = calm ? 1 : smooth((innerHeight - box.getBoundingClientRect().top) / (innerHeight * 0.95)); x += (+r.value - x) * (calm ? 1 : 0.14);
    box.style.setProperty('--x', x.toFixed(2) + '%'); box.style.setProperty('--m', mix(9, 0, q).toFixed(2) + 'vw'); box.style.setProperty('--r', mix(40, 0, q).toFixed(1) + 'px');
  });
}
