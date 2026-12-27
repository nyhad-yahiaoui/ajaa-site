/** Données communes aux trois langues. Modifier ici : coordonnées, réseaux, adresse du site. */
export const SITE = {
  /** Netlify fournit l'adresse réelle du site ; sinon, celle-ci. */
  url: (import.meta.env.URL as string | undefined) || 'https://ajaa-autistes.com',
  name: 'Association Jeunes et Adultes Autistes',
  short: 'AJAA',
  email: 'aja.autiste.bejaia@gmail.com',
  /** Reçoit les questions du formulaire (jamais affichée) : lien de secours si l'envoi échoue. Les alertes se règlent dans Netlify. */
  formEmail: 'ajaabejaia.contact@gmail.com',
  facebook: 'https://www.facebook.com/AjaaBejaia',
  website: 'https://ajaa-autistes.com',
  whatsapp: '+213 794 07 14 68',
  phones: { maison: '030 19 87 76', cellule: '05 56 47 42 65', association: '0554 55 74 17' },
  mapQuery: 'Tala Merkha, Béjaïa, Algérie',
  /** Siège de l'association. */
  officeQuery: 'Stade scolaire Naceria, Béjaïa, Algérie',
};
export const tel = (n: string) => 'tel:' + (n.startsWith('+') ? n : '+213' + n.replace(/^0/, '')).replace(/\s/g, '');
/** Affiche les rubriques « à compléter ». Passer à false pour les masquer tant qu'elles sont vides. */
export const SHOW_PLACEHOLDERS = true;
