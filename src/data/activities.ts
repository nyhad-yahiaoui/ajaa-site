import type { RoomId } from './plan';
export type Program = 'school' | 'auto' | 'social' | 'work';
export type ActivityId = 'cooking' | 'painting' | 'garden' | 'sport' | 'outings' | 'clay' | 'coloring' | 'computer' | 'care' | 'senses';
/** Ordre, programmes, photos (public/img) et pièce liée. Les textes sont dans src/i18n. */
export const ACTIVITIES: { id: ActivityId; programs: Program[]; photos: string[]; room?: RoomId; bg: string; size?: 'wide' | 'tall' }[] = [
  { id: 'cooking', programs: ['auto'], photos: ['pizza', 'persil', 'fouet'], room: 'kitchen', bg: '#FFE0A3', size: 'wide' },
  { id: 'painting', programs: ['work'], photos: ['bouquet', 'peinture'], room: 'pottery', bg: '#FBCFDA', size: 'tall' },
  { id: 'outings', programs: ['social'], photos: ['montagne', 'neige'], bg: '#C3DCFA' },
  { id: 'garden', programs: ['work'], photos: ['plantation', 'fleurs', 'planter'], bg: '#D2EBC2', size: 'wide' },
  { id: 'computer', programs: ['school'], photos: ['ecrire', 'souris', 'ordi'], room: 'computer', bg: '#DDD3F8' },
  { id: 'sport', programs: ['social'], photos: ['stade', 'terrain'], bg: '#BCE7D7', size: 'wide' },
  { id: 'clay', programs: ['work'], photos: ['poterie'], room: 'pottery', bg: '#F8D3BB' },
  { id: 'coloring', programs: ['school'], photos: ['mandala'], room: 'fine', bg: '#FFF0A6' },
  { id: 'senses', programs: ['auto'], photos: ['sens-lumieres', 'sens-jour'], room: 'sensory', bg: '#D9C4F2', size: 'wide' },
  { id: 'care', programs: ['auto'], photos: [], bg: '#BFE6F2', size: 'wide' },
];
