/** Projection axonométrique partagée par le dessin (à la construction) et par le guide qui s'y déplace (dans le navigateur). */
export const A = 1.4, B = 0.3, C = -0.2, D = 1.22, OX = 40, OY = 236;
export const iso = (x: number, y: number, z = 0): [number, number] => [A * x + B * y + OX, C * x + D * y - z + OY];
