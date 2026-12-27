/** Les calendriers en vente (section « Aidez-nous à grandir »). prix : en dinars, ou null tant qu'il n'est pas fixé. couverture : nom d'une image de public/img, ou null. */
export interface Calendrier { id: string; nom: { fr: string; ar: string; en: string }; prix: number | null; couverture: string | null; paysage?: boolean }
export const CALENDRIERS: Calendrier[] = [
  { id: 'mural', nom: { fr: 'Calendrier mural A4', ar: 'رزنامة حائطية A4', en: 'A4 wall calendar' }, prix: null, couverture: 'calendrier' },
  { id: 'planning', nom: { fr: 'Planning A3', ar: 'مخطّط سنوي A3', en: 'A3 year planner' }, prix: null, couverture: 'planning', paysage: true },
  { id: 'bureau', nom: { fr: 'Calendrier de bureau A5', ar: 'رزنامة مكتب A5', en: 'A5 desk calendar' }, prix: null, couverture: 'bureau', paysage: true },
];
/** Mettre à true pour ouvrir la vente au public. En attendant, BOUTIQUE=1 npm run dev permet de voir la section. */
export const VENTE_OUVERTE: boolean = false || import.meta.env.BOUTIQUE === '1';
