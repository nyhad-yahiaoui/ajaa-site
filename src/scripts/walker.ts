import { START, place, route, type Pt } from '../data/walk';
import { ROOMS, ROOM_ORDER, type RoomId } from '../data/plan';
import { iso } from '../lib/iso';
import { isCalm } from './util';

/** Le guide marche dans le dessin, en passant par les portes. Sans choix du visiteur, il visite tranquillement ; dès qu'une pièce est choisie, il s'y rend et y reste. */
export function initWalker(svg: SVGSVGElement, onMove?: (u: number) => void) {
  const G = svg.querySelector<SVGGElement>('.walker')!, I = G.querySelector<SVGGElement>('.walker-in')!;
  let pos: Pt = [...START], from = 'sensory', next = '', room: RoomId = 'sensory', chosen = false, seen = false, raf = 0, timer = 0;
  const draw = (step = 0) => { const [u, v] = iso(pos[0], pos[1]); G.setAttribute('transform', `translate(${u.toFixed(1)} ${v.toFixed(1)})`); I.setAttribute('transform', step ? `translate(0 ${(-Math.abs(Math.sin(step)) * 6).toFixed(1)}) rotate(${(Math.sin(step) * 4).toFixed(1)})` : ''); G.classList.toggle('moving', !!step); };
  function follow(names: string[], speed: number, done: () => void) {
    cancelAnimationFrame(raf); const P = [pos, ...names.map(place)], L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), T = L.reduce((a, b) => a + b, 0); let d = 0, last = performance.now();
    if (T < 1) return done();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; const edge = Math.min(1, 0.35 + d / 30, 0.25 + (T - d) / 30); if (seen) d += speed * edge * dt; let r = d, i = 0; while (i < L.length - 1 && r > L[i]) r -= L[i++];
      if (i > 0) from = names[i - 1]; next = names[i]; const k = L[i] ? Math.min(1, r / L[i]) : 1; pos = [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k];
      if (d >= T) { pos = [...P[P.length - 1]] as Pt; next = ''; draw(); done(); return; } draw(d / 7 + 0.01); if (chosen) onMove?.(iso(...pos)[0]); raf = requestAnimationFrame(tick);
    }; raf = requestAnimationFrame(tick);
  }
  const stroll = (ms: number) => { clearTimeout(timer); timer = window.setTimeout(() => { if (isCalm() || !seen || chosen) return; const o = ROOM_ORDER.filter((r) => r !== room && r !== 'circ'); go(o[Math.floor(Math.random() * o.length)], 62); }, ms); };
  function go(r: RoomId, speed: number) { clearTimeout(timer); const way = route(from, r); if (next && way[1] === next) way.shift(); room = r; follow(way, speed, () => { from = r; stroll(3200); }); }
  const jump = (r: RoomId) => { cancelAnimationFrame(raf); clearTimeout(timer); room = r; from = r; next = ''; pos = [...ROOMS[r].anchor]; draw(); onMove?.(iso(...pos)[0]); };
  draw(); new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen && from === room) stroll(1800); }, { threshold: 0.2 }).observe(svg);
  document.addEventListener('ajaa:calm', () => { if (isCalm()) jump(room); else stroll(1500); });
  return { to(r: RoomId, now = false) { if (!now) chosen = true; if (now || isCalm()) return jump(r); if (r !== room || from !== r) go(r, 250); } };
}
