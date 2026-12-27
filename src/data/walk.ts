/** Les trajets de la mascotte dans la maison, en unités du plan. Elle passe par les portes, jamais à travers les murs. */
import { ROOMS, type RoomId } from './plan';
export type Pt = [number, number];
/** Chaque point mène au suivant vers le centre de la maison (le hall). */
const TREE: Record<string, [Pt, string | null]> = {
  hall: [[222, 236], null], entry: [[158, 183], 'hall'], in: [[152, 142], 'entry'], doorCrisis: [[130, 140], 'in'], crisis: [ROOMS.crisis.anchor, 'doorCrisis'],
  doorOut: [[154, 97], 'in'], porch: [[152, 74], 'doorOut'], out: [ROOMS.out.anchor, 'porch'], byKitchen: [[122, 205], 'entry'], kitchen: [ROOMS.kitchen.anchor, 'byKitchen'],
  doorComm: [[222, 261], 'hall'], comm: [ROOMS.comm.anchor, 'doorComm'], hall2: [[271, 238], 'hall'], doorAdmin: [[271, 261], 'hall2'], admin: [ROOMS.admin.anchor, 'doorAdmin'],
  pass: [[346, 240], 'hall2'], turn: [[493, 241], 'pass'], corr: [[493, 188], 'turn'], c1: [[454, 187], 'corr'], doorSens: [[454, 157], 'c1'], sensory: [ROOMS.sensory.anchor, 'doorSens'],
  c2: [[518, 187], 'corr'], doorPot: [[518, 157], 'c2'], pottery: [ROOMS.pottery.anchor, 'doorPot'], c3: [[644, 187], 'c2'], doorComp: [[644, 157], 'c3'], computer: [ROOMS.computer.anchor, 'doorComp'],
  doorFine: [[715, 190], 'c3'], fine: [ROOMS.fine.anchor, 'doorFine'], circ: [ROOMS.circ.anchor, 'hall'],
};
export const place = (n: string) => TREE[n][0];
export const START: Pt = ROOMS.sensory.anchor;
const up = (n: string) => { const o = [n]; let p = TREE[n][1]; while (p) { o.push(p); p = TREE[p][1]; } return o; };
/** Les étapes pour aller d'un point (pièce, porte, couloir) à une pièce. */
export function route(from: string, to: RoomId): string[] {
  const a = up(from), b = up(to), meet = a.find((n) => b.includes(n))!;
  return [...a.slice(0, a.indexOf(meet) + 1), ...b.slice(0, b.indexOf(meet)).reverse()];
}
/** Du plan au dessin en axonométrie (public/img/axo.webp) : perspective calée sur les angles des pièces. */
const H = [1.394844, 0.2101052, -2.150749, -0.08342572, 1.268483, 65.4377, -3.724105e-05, 0.0001070454];
export const toAxo = ([x, y]: Pt): Pt => { const k = H[6] * x + H[7] * y + 1; return [(H[0] * x + H[1] * y + H[2]) / k, (H[3] * x + H[4] * y + H[5]) / k]; };
