import { ROOM_ORDER, type RoomId } from '../data/plan';
import { $, $$, isCalm, press, say } from './util';
import { initWalker } from './walker';
export function initHouse(svg: SVGSVGElement) {
  const box = svg.parentElement as HTMLElement; const pick = !!document.querySelector('#fiche');
  const pan = (u: number, smooth = false) => { const over = box.scrollWidth - box.clientWidth; if (over > 4) box.scrollTo({ left: (u / 1330) * box.scrollWidth - box.clientWidth / 2, behavior: smooth && !isCalm() ? 'smooth' : 'auto' }); };
  const walker = initWalker(svg, (u) => { if (pick) pan(u); });
  const mark = (id: string | null, cls: string) => $$('[data-floor]', svg).forEach((f) => f.classList.toggle(cls, f.dataset.floor === id));
  $$('[data-room]', svg).forEach((a) => { a.addEventListener('pointerenter', () => mark(a.dataset.room!, 'hi')); a.addEventListener('pointerleave', () => mark(null, 'hi')); a.addEventListener('focus', () => mark(a.dataset.room!, 'hi')); a.addEventListener('blur', () => mark(null, 'hi')); });
  if (!pick) return;
  const S = $$('[data-sheet]'), B = $$('[data-pick]'), H = $$('[data-room]', svg); let cur: RoomId = 'sensory';
  function select(id: RoomId, how: 'first' | 'user' = 'user') {
    cur = id; mark(id, 'on'); S.forEach((s) => s.classList.toggle('on', s.dataset.sheet === id)); press(B, $(`[data-pick=${id}]`)); H.forEach((a) => a.setAttribute('aria-pressed', String(a.dataset.room === id))); svg.dataset.cur = id;
    if (how === 'user') { walker.to(id); history.replaceState(null, '', '#' + id); say($('h2', $(`[data-sheet=${id}]`)).textContent!); }
  }
  const step = (n: number) => select(ROOM_ORDER[(ROOM_ORDER.indexOf(cur) + n + ROOM_ORDER.length) % ROOM_ORDER.length]);
  H.forEach((a) => { a.addEventListener('click', (e) => { e.preventDefault(); select(a.dataset.room as RoomId); }); a.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); select(a.dataset.room as RoomId); } }); });
  B.forEach((b) => b.addEventListener('click', () => { select(b.dataset.pick as RoomId); const r = box.getBoundingClientRect(); if (r.bottom < 200 || r.top > innerHeight) $('#visite').scrollIntoView({ behavior: isCalm() ? 'auto' : 'smooth' }); }));
  $$('[data-step]').forEach((b) => b.addEventListener('click', () => step(+b.dataset.step!)));
  $$('[data-goto]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); select(a.dataset.goto as RoomId); $('#visite').scrollIntoView({ behavior: isCalm() ? 'auto' : 'smooth' }); $('h2', $(`[data-sheet=${cur}]`)).focus({ preventScroll: true }); }));
  const from = location.hash.slice(1) as RoomId; select(ROOM_ORDER.includes(from) ? from : 'sensory', 'first'); if (ROOM_ORDER.includes(from)) { walker.to(from, true); requestAnimationFrame(() => scrollTo(0, 0)); } else pan(700);
}
