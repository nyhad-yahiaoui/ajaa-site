import gsap from 'gsap';
import { START, place, route, toAxo, type Pt } from '../data/walk';
import { ROOMS, ROOM_ORDER, type RoomId } from '../data/plan';
import { $$, isCalm } from './util';

/** Position partagée par le dessin, le plan et la maquette : la mascotte est au même endroit dans les trois vues. */
export const walker = { x: START[0], y: START[1], dir: 1, step: 0, moving: false };
const watch = new Set<() => void>(); export const onWalk = (f: () => void) => { watch.add(f); f(); };
let room: RoomId = 'sensory', chosen = false, visible = false, tw: gsap.core.Tween | null = null, timer = 0, at = 'sensory', heading = '';
const G = $$<SVGGElement>('.walker');
function draw() {
  for (const g of G) { const [x, y] = g.dataset.view === 'axo' ? toAxo([walker.x, walker.y]) : [walker.x, walker.y]; g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); g.classList.toggle('moving', walker.moving); (g.querySelector('.walker-in') as SVGGElement).setAttribute('transform', `translate(0 ${(-Math.abs(Math.sin(walker.step)) * 5).toFixed(1)}) rotate(${(Math.sin(walker.step) * 4).toFixed(1)})`); }
  watch.forEach((f) => f());
}
/** Suit une ligne brisée à vitesse constante. */
function follow(P: Pt[], speed: number, done: () => void, names: string[] = []) {
  tw?.kill(); const L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), total = L.reduce((a, b) => a + b, 0), o = { d: 0 };
  if (total < 1) return done(); walker.moving = true;
  tw = gsap.to(o, { d: total, duration: total / speed, ease: 'sine.inOut', onUpdate() { let i = 0, r = o.d; while (i < L.length - 1 && r > L[i]) r -= L[i++]; if (i > 0 && names[i - 1]) at = names[i - 1]; heading = names[i] ?? ''; const k = L[i] ? Math.min(1, r / L[i]) : 1, a = P[i], b = P[i + 1]; walker.x = a[0] + (b[0] - a[0]) * k; walker.y = a[1] + (b[1] - a[1]) * k; if (Math.abs(b[0] - a[0]) > 2) walker.dir = b[0] > a[0] ? 1 : -1; walker.step = o.d / 6; draw(); }, onComplete() { walker.moving = false; walker.step = 0; draw(); done(); } });
}
const rest = (ms: number) => { clearTimeout(timer); timer = window.setTimeout(next, ms); };
/** Elle visite la maison toute seule ; dès qu'une pièce est choisie, elle s'y rend et y flâne. */
function next() {
  if (isCalm() || !visible || document.hidden) return;
  if (!chosen) { const near = ROOM_ORDER.filter((r) => r !== room); go(near[Math.floor(Math.random() * near.length)], 105); return; }
  const [x, y] = ROOMS[room].anchor, a = Math.random() * Math.PI * 2; follow([[walker.x, walker.y], [x + Math.cos(a) * 20, y + Math.sin(a) * 14]], 26, () => rest(1600 + Math.random() * 2200));
}
function go(r: RoomId, speed: number) {
  // On repart de la dernière étape franchie, même en cours de route : jamais à travers un mur
  const way = route(at, r); room = r; clearTimeout(timer);
  if (tw?.isActive() && way.length > 1 && way[1] === heading) way.shift(); heading = '';
  follow([[walker.x, walker.y], ...way.map(place)], speed, () => { at = r; rest(chosen ? 1500 : 2400); }, way);
}
export function walkTo(r: RoomId, now = false) {
  if (!now) chosen = true;
  if (now || isCalm()) { tw?.kill(); clearTimeout(timer); room = at = r; [walker.x, walker.y] = ROOMS[r].anchor; walker.moving = false; walker.step = 0; draw(); return; }
  if (r === room && !walker.moving) return; if (r === room) return; go(r, 230);
}
export function initWalker(stage: HTMLElement) {
  draw(); new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) { if (tw?.paused()) tw.resume(); else if (!walker.moving) rest(1200); } else tw?.pause(); }, { threshold: 0.15 }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !walker.moving) rest(1200); });
  // Mode calme : elle s'arrête sur-le-champ, dans la pièce où elle allait
  new MutationObserver(() => { if (isCalm()) walkTo(room, true); else if (!walker.moving) rest(1200); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
