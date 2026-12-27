/**
 * Relevé du plan Revit du mémoire (figure 3.9). Coordonnées en unités du plan ; 1 unité = SCALE mètre,
 * échelle calée sur le bureau administratif (9,86 m²). Alimente à la fois le plan 2D et la maquette 3D.
 */
export const SCALE = 0.03124;
export type RoomId = 'sensory' | 'crisis' | 'kitchen' | 'pottery' | 'computer' | 'fine' | 'comm' | 'admin' | 'circ' | 'out';
export const ROOM_ORDER: RoomId[] = ['sensory', 'crisis', 'kitchen', 'pottery', 'computer', 'fine', 'comm', 'admin', 'circ', 'out'];

type Pt = [number, number];
const box = (x0: number, y0: number, x1: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** Couleurs de zonage de l'axonométrie originale (figure 3.10). */
export const ROOMS: Record<RoomId, { color: string; area: number; anchor: Pt; polys: Pt[][]; photos: string[] }> = {
  sensory: { color: '#FCB6D4', area: 19.08, anchor: [402, 95], photos: ['sens-jour', 'sens-lumieres'],
    polys: [[[342, 18], [460, 18], [460, 59], [478, 59], [478, 156], [410, 156], [410, 177], [342, 177]]] },
  crisis: { color: '#CEC9C4', area: 6.12, anchor: [74, 130], photos: ['crise-1', 'crise-2'], polys: [box(19, 101, 128, 159)] },
  kitchen: { color: '#FCD0B0', area: 26.0, anchor: [84, 268], photos: ['cuisine'], polys: [box(19, 163, 148, 372)] },
  pottery: { color: '#FFF59A', area: 10.81, anchor: [541, 107], photos: ['poterie'], polys: [box(482, 59, 600, 156)] },
  computer: { color: '#FFF59A', area: 10.34, anchor: [658, 107], photos: ['ordi'], polys: [box(603, 59, 713, 156)] },
  fine: { color: '#FFF59A', area: 14.29, anchor: [765, 135], photos: ['motricite'], polys: [box(717, 59, 814, 211)] },
  comm: { color: '#FFF59A', area: 9.86, anchor: [198, 317], photos: ['comm'], polys: [box(151, 262, 244, 372)] },
  admin: { color: '#3D74AE', area: 9.86, anchor: [295, 317], photos: ['admin'], polys: [box(249, 262, 341, 372)] },
  circ: { color: '#B9EFCF', area: 45.34, anchor: [222, 215], photos: ['couloir', 'passage', 'casiers', 'hall'], polys: [
    [[132, 101], [171, 101], [171, 127], [212, 127], [212, 169], [260, 169], [260, 208], [280, 208], [280, 221], [341, 221], [341, 259], [148, 259], [148, 163], [132, 163]],
    [[291, 125], [338, 125], [338, 181], [413, 181], [413, 160], [713, 160], [713, 211], [291, 211]],
    box(351, 221, 519, 262)] },
  out: { color: '#C3DDF6', area: 14.14, anchor: [95, 73], photos: ['balcon'], polys: [box(19, 53, 171, 92), box(278, 11, 332, 50), box(622, 20, 697, 50), box(13, 382, 180, 406)] },
};
/** Pièces d'eau : présentes sur le plan, sans fiche. */
export const WET: Pt[][] = [box(181, 59, 212, 124), box(222, 59, 287, 159), box(291, 59, 338, 121)];

/** [x0, y0, x1, y1, type] — w : mur, p : garde-corps de balcon, g : fenêtre */
export type Wall = [number, number, number, number, 'w' | 'p' | 'g'];
const w = (...r: number[][]): Wall[] => r.map((a) => [...a, 'w'] as unknown as Wall);
const p = (...r: number[][]): Wall[] => r.map((a) => [...a, 'p'] as unknown as Wall);
const g = (...r: number[][]): Wall[] => r.map((a) => [...a, 'g'] as unknown as Wall);
export const WALLS: Wall[] = [
  ...w([9, 53, 19, 382], [19, 92, 38, 101], [58, 92, 88, 101], [110, 92, 141, 101], [167, 92, 171, 101], [171, 50, 181, 127], [181, 50, 186, 59], [206, 50, 222, 59],
    [181, 124, 184, 127], [207, 124, 212, 127], [212, 59, 222, 169], [128, 101, 132, 128], [128, 152, 132, 163], [19, 159, 128, 163], [222, 159, 291, 163], [222, 163, 271, 169],
    [260, 169, 271, 208], [271, 197, 291, 203], [280, 203, 291, 221], [291, 211, 480, 221], [506, 211, 824, 221], [287, 163, 291, 197], [222, 50, 241, 59], [261, 50, 296, 59],
    [315, 50, 342, 59], [287, 59, 291, 132], [287, 155, 291, 159], [291, 121, 310, 125], [334, 121, 338, 125], [338, 59, 342, 181], [332, 8, 342, 19], [332, 45, 342, 50],
    [342, 8, 470, 18], [460, 18, 470, 59], [470, 50, 536, 59], [585, 50, 640, 59], [342, 177, 413, 181], [409, 160, 413, 177], [409, 156, 431, 160], [477, 59, 482, 156], [477, 156, 507, 160],
    [530, 156, 632, 160], [600, 59, 603, 156], [656, 156, 713, 160], [686, 50, 734, 59], [713, 59, 717, 179], [713, 202, 717, 211], [784, 50, 824, 59], [814, 59, 824, 211],
    [341, 221, 351, 227], [341, 253, 351, 382], [351, 262, 523, 273], [519, 221, 523, 232], [519, 255, 523, 262], [148, 259, 209, 262], [235, 259, 258, 262], [284, 259, 341, 262],
    [148, 262, 151, 372], [244, 262, 249, 372], [19, 372, 27, 382], [76, 372, 92, 382], [139, 372, 190, 382], [238, 372, 256, 382], [304, 372, 341, 382]),
  ...g([38, 92, 58, 101], [88, 92, 110, 101], [186, 50, 206, 59], [241, 50, 261, 59], [296, 50, 315, 59], [536, 50, 585, 59], [734, 50, 784, 59], [27, 372, 76, 382], [190, 372, 238, 382], [256, 372, 304, 382]),
  ...p([9, 50, 171, 53], [274, 8, 332, 11], [274, 11, 278, 50], [613, 11, 708, 20], [613, 20, 622, 50], [697, 20, 708, 50], [9, 382, 13, 409], [13, 406, 183, 409], [180, 382, 183, 406]),
];
