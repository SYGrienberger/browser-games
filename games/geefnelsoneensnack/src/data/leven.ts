import { fmt } from '../format';

// Nelson's life for the reïncarnatie: how old and how heavy the snacks he ate in this life made him.
export const KG_PER_SNACK = 0.15; // a frikandel, give or take

/** Things to weigh Nelson against, light to heavy: [kilo, name]. */
export const THINGS: [kg: number, name: string][] = [
  [6e3, 'een olifant'], [1.5e5, 'een blauwe vinvis'], [1e7, 'de Eiffeltoren'], [6e9, 'de piramide van Cheops'],
  [8e14, 'de Mount Everest'], [7.3e22, 'de maan'], [6e24, 'de aarde'], [1.9e27, 'Jupiter'], [2e30, 'de zon'],
  [8e36, 'het zwarte gat in het midden van de Melkweg'], [1.5e42, 'de hele Melkweg'],
];

export const kilos = (eaten: number) => eaten * KG_PER_SNACK;
/** Index into THINGS of the heaviest thing Nelson outweighs (-1: not even an olifant). */
export const heaviest = (eaten: number) => { let i = -1; while (i + 1 < THINGS.length && kilos(eaten) >= THINGS[i + 1][0]) i++; return i; };
/** "zo zwaar als Jupiter" or "37 keer zo zwaar als de aarde" (or nothing yet). */
export function weighs(eaten: number) {
  const i = heaviest(eaten);
  if (i < 0) return null;
  const [kg, name] = THINGS[i], x = kilos(eaten) / kg;
  return x < 2 ? `zo zwaar als ${name}` : `${fmt(x, 0, x >= 1e6)} keer zo zwaar als ${name}`;
}
/** How old Nelson gets: the more he ate, the younger he dies. 85 minus 2 years per factor 10 eaten (1e15: 55, 1e24: 37), never under 16. */
export const age = (eaten: number) => Math.max(16, Math.round(85 - 2 * Math.log10(Math.max(10, eaten))));

/** The funeral, a few lines per reïncarnatie (picked by its number). */
const FUNERAL = [
  'De kist was een frituurmand. Er moesten twaalf kranen aan te pas komen.',
  'Na afloop kreeg iedereen een kroket. Nelson had het zo gewild.',
  'De oma\'s huilden. "Hij was nog zo mager," zei er één.',
  'De snackbar ging een dag dicht. De frituur bleef aan, uit respect.',
  'Het rouwbord stond vol met frikandellen. Niemand durfde er een te pakken.',
  'De bezorgers reden een ererondje. Met de tas vol.',
  'Een meeuw stal een frietje van de rouwtafel. Nelson zou trots zijn geweest.',
  'De dominee sprak over "een man met een groot hart. En een nog grotere maag."',
  'Het graf moest drie keer worden uitgegraven. Het bleef te klein.',
  'Er werd mayo gestrooid in plaats van rijst.',
];
export const funeral = (n: number) => [0, 1, 2].map((k) => FUNERAL[(n * 3 + k) % FUNERAL.length]);
