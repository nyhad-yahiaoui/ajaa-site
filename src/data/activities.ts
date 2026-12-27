import type { RoomId } from './plan';
export type Program = 'school' | 'auto' | 'social' | 'work';
export type ActivityId = 'cooking' | 'painting' | 'garden' | 'sport' | 'outings' | 'clay' | 'coloring' | 'computer' | 'care' | 'senses';
/** Ordre, programmes, photos (public/img) et pièce liée. Les textes sont dans src/i18n. */
export const ACTIVITIES: { id: ActivityId; programs: Program[]; photos: string[]; room?: RoomId; bg: string; size?: 'wide' | 'tall' }[] = [
  { id: 'cooking', programs: ['auto'], photos: ['pizza', 'persil', 'fouet'], room: 'kitchen', bg: '#FFD27A', size: 'wide' },
  { id: 'painting', programs: ['work'], photos: ['bouquet', 'peinture', 'logo-peint'], room: 'pottery', bg: '#F9B8C9', size: 'tall' },
  { id: 'outings', programs: ['social'], photos: ['groupe-neige', 'groupe-gradins', 'groupe-plage', 'neige'], bg: '#A9CDF7' },
  { id: 'garden', programs: ['work'], photos: ['plantation', 'fleurs', 'planter'], bg: '#BFE3A8', size: 'wide' },
  { id: 'computer', programs: ['school'], photos: ['ecrire', 'souris', 'ordi'], room: 'computer', bg: '#CFC2F5' },
  { id: 'sport', programs: ['social'], photos: ['stade', 'terrain'], bg: '#9FDCC4', size: 'wide' },
  { id: 'clay', programs: ['work'], photos: ['poterie'], room: 'pottery', bg: '#F2BE9C' },
  { id: 'coloring', programs: ['school'], photos: ['mandala'], room: 'fine', bg: '#FFF0A6' },
  { id: 'senses', programs: ['auto'], photos: ['sens-lumieres', 'sens-jour'], room: 'sensory', bg: '#D9C4F2', size: 'wide' },
  { id: 'care', programs: ['auto'], photos: [], bg: '#BFE6F2', size: 'wide' },
];
