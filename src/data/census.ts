/**
 * Recensement des enfants autistes de la wilaya de Béjaïa. ANAA, bureau de Béjaïa, novembre 2025.
 * Valeurs relevées sur les graphiques du document, en %. Elles décrivent les familles participantes,
 * pas la prévalence de l'autisme. « unknown » : part visible sur le graphique, sans légende.
 */
export const CENSUS = {
  school: [['now', 65.6], ['past', 20.8], ['never', 11.5], ['unknown', 2.1]],
  age: [['5–9', 28], ['10–14', 32], ['15–19', 21], ['20–23', 15], ['> 23', 2]],
  level: [['primary', 58.1], ['middle', 32.6], ['high', 5.8], ['prep', 1.2], ['akbou', 1.2]],
  town: [['bejaia', 52.1], ['ouedghir', 6.3], ['tichy', 5.2], ['akbou', 4.2], ['seddouk', 4.2], ['tazmalt', 4.2], ['amizour', 3.1], ['aokas', 3.1]],
  sex: [['m', 80.2], ['f', 19.8]],
} as const;
