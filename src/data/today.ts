/** Les chiffres de l'association (tableau « Statistiques » du 1er décembre 2026). À mettre à jour ici : tout le site suit. */
export const TODAY = {
  date: '2026-12-01',
  full: { n: 28, boys: 23, girls: 5, school: 2, uni: 0, training: 1 },
  part: { n: 28, boys: 20, girls: 8, school: 8, uni: 2, training: 2 },
  wait: { n: 37, boys: 32, girls: 5 },
  staff: 15,
} as const;
export const PEOPLE = TODAY.full.n + TODAY.part.n;
