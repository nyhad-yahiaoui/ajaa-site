/** Les calendriers en vente (section « Aidez-nous à grandir »). prix : en dinars, ou null tant qu'il n'est pas fixé. couverture : nom d'une image de public/img, ou null. */
export interface Calendrier { id: string; nom: { fr: string; ar: string; en: string }; prix: number | null; couverture: string | null }
export const CALENDRIERS: Calendrier[] = [
  { id: 'v1', nom: { fr: 'Version 1', ar: 'النسخة 1', en: 'Version 1' }, prix: null, couverture: 'calendrier' },
  { id: 'v2', nom: { fr: 'Version 2', ar: 'النسخة 2', en: 'Version 2' }, prix: null, couverture: null },
  { id: 'v3', nom: { fr: 'Version 3', ar: 'النسخة 3', en: 'Version 3' }, prix: null, couverture: null },
];
/** Mettre à true pour ouvrir la vente au public. En attendant, BOUTIQUE=1 npm run dev permet de voir la section. */
export const VENTE_OUVERTE = false || import.meta.env.BOUTIQUE === '1';
