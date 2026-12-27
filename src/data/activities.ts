import type { RoomId } from './plan';
export type Program = 'school' | 'auto' | 'social' | 'work';
export type ActivityId = 'cooking' | 'painting' | 'garden' | 'sport' | 'outings' | 'clay' | 'coloring' | 'computer' | 'care' | 'senses';
/** Ordre, programmes, photos (public/img) et pièce liée. Les textes sont dans src/i18n. */
export const ACTIVITIES: { id: ActivityId; programs: Program[]; photos: string[]; room?: RoomId; }[] = [
  { id: 'cooking', programs: ['auto'], photos: ['pizza', 'persil', 'fouet'], room: 'kitchen' },
  { id: 'painting', programs: ['work'], photos: ['bouquet', 'peinture'], room: 'pottery' },
  { id: 'outings', programs: ['social'], photos: ['montagne', 'neige'] },
  { id: 'garden', programs: ['work'], photos: ['plantation', 'fleurs', 'planter'] },
  { id: 'computer', programs: ['school'], photos: ['ecrire', 'souris', 'ordi'], room: 'computer' },
  { id: 'sport', programs: ['social'], photos: ['stade', 'terrain'] },
  { id: 'clay', programs: ['work'], photos: ['poterie'], room: 'pottery' },
  { id: 'coloring', programs: ['school'], photos: ['mandala'], room: 'fine' },
  { id: 'senses', programs: ['auto'], photos: ['sens-lumieres', 'sens-jour'], room: 'sensory' },
  { id: 'care', programs: ['auto'], photos: [] },
];
