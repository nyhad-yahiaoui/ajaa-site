/**
 * L'axonométrie de la maison, calculée à partir du plan exact (data/plan.ts) : mêmes murs, mêmes pièces, même orientation que le dessin d'origine.
 * Rendue en SVG au moment de la construction du site : nette à toutes les tailles, aucune bibliothèque dans le navigateur.
 */
import { ROOMS, ROOM_ORDER, WALLS, WET, type RoomId, type Wall } from '../data/plan';
import { iso } from './iso';
export { iso };
export type P = [number, number];
export const H = { w: 40, p: 15, g: 40 } as const;
const f = (p: P) => p.map((n) => n.toFixed(1)).join(' ');
const poly = (pts: P[]) => 'M' + pts.map(f).join('L') + 'Z';
export const VIEW = '0 0 1330 780';

export const floors = ROOM_ORDER.map((id) => ({ id, d: ROOMS[id].polys.map((q) => poly(q.map(([x, y]) => iso(x, y)))).join('') }));
export const wet = WET.map((q) => poly(q.map(([x, y]) => iso(x, y)))).join('');
/** Dalle : l'épaisseur du sol, qui pose la maison sur la page. */
const slab: P[] = [[9, 50], [171, 50], [274, 50], [274, 8], [342, 8], [470, 8], [470, 50], [613, 50], [613, 11], [708, 11], [708, 50], [824, 50], [824, 221], [523, 221], [523, 273], [351, 273], [351, 382], [183, 382], [183, 409], [9, 409]];
export const base = { top: poly(slab.map(([x, y]) => iso(x, y))), shade: poly(slab.map(([x, y]) => { const [u, v] = iso(x, y, -10); return [u, v] as P; })), cast: poly(slab.map(([x, y]) => { const [u, v] = iso(x, y, -10); return [u + 16, v + 26] as P; })) };

/** Ordre du peintre : un mur est dessiné avant ceux qui peuvent le cacher (vue depuis le sud-ouest). */
function sorted(ws: Wall[]) {
  const far = (a: Wall, b: Wall) => a[3] <= b[1] || a[0] >= b[2]; // a est derrière b
  const n = ws.length, before: number[][] = ws.map(() => []), deg = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && far(ws[i], ws[j]) && !far(ws[j], ws[i])) { before[i].push(j); deg[j]++; }
  const out: Wall[] = [], q = ws.map((_, i) => i).filter((i) => !deg[i]).sort((a, b) => ws[a][1] - ws[b][1]);
  while (q.length) { const i = q.shift()!; out.push(ws[i]); for (const j of before[i]) if (!--deg[j]) q.push(j); }
  return out.length === n ? out : ws;
}
export const walls = sorted(WALLS).map(([x0, y0, x1, y1, t]) => {
  const h = H[t], z0 = 0;
  return { t, top: poly([iso(x0, y0, h), iso(x1, y0, h), iso(x1, y1, h), iso(x0, y1, h)]), south: poly([iso(x0, y1, z0), iso(x1, y1, z0), iso(x1, y1, h), iso(x0, y1, h)]), west: poly([iso(x0, y0, z0), iso(x0, y1, z0), iso(x0, y1, h), iso(x0, y0, h)]),
    pane: t === 'g' ? poly([iso(x0 + 2, y1, 13), iso(x1 - 2, y1, 13), iso(x1 - 2, y1, 33), iso(x0 + 2, y1, 33)]) : '' };
});
export const at = (id: RoomId): P => iso(...ROOMS[id].anchor);
