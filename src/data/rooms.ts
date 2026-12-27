import type { RoomId } from './plan';
/** Couleur du sol de chaque pièce dans le dessin. Jamais les trois couleurs officielles, réservées aux personnes. */
export const FLOORS: Record<RoomId, string> = { sensory: '#D6C8F0', crisis: '#C7CDDA', kitchen: '#F6C7A2', pottery: '#F2DA98', computer: '#BCD5F2', fine: '#F2DA98', comm: '#F3CBC0', admin: '#C2D0E6', circ: '#C9E2CB', out: '#DCE9F6' };
