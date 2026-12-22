// De clanoorlog: twee clans vechten een dag lang tegen elkaars ghosts. Wat het oplevert en hoe je sterren telt.
// Puur: het spel toont het, de server (worker/sociaal/clanoorlog.js) rekent ermee. Is er geen echte clan, dan komt er
// een clan van het spel zelf: nepclans.js.

const MIN = 60_000, UUR = 60 * MIN;
export const DUUR = 24 * UUR;               // zo lang duurt een oorlog
export const ZOEKTIJD = 2 * MIN;            // is er dan nog geen echte clan, dan komt er een van het spel zelf (nepclans.js)
export const UITLOOP = 15 * MIN;            // een gevecht dat nog liep toen de tijd om was, telt zo lang nog mee
export const AANVALLEN_PER = 2;             // zoveel gevechten heeft elke strijder
export const MAX_STRIJDERS = 15;            // aan elke kant
export const MAX_VERSCHIL = 12;             // levels die twee clans gemiddeld mogen schelen
export const MAX_STERREN = 3, GOUD_PER_STER = 30;
// In de clankas, per strijder; alleen voor een clan die ook echt aanviel.
export const KAS = { winst: 150, gelijk: 75, verlies: 40 };

// Eén gevecht: 3 = gewonnen met nog de helft van je leven, 2 = gewonnen, 1 = verloren, maar de ander was half weg.
export const sterrenVan = (uit) => (uit.gewonnen ? (uit.hp >= uit.maxHp / 2 ? 3 : 2) : (uit.deel ?? 0) >= 0.5 ? 1 : 0);

// De stand van een kant. aanvallen: [{ doel, sterren, deel }]; n: zoveel vijanden zijn er. Per vijand telt het beste gevecht.
export function tel(aanvallen, n) {
  const beste = {};
  for (const a of aanvallen) { const b = beste[a.doel]; if (!b || a.sterren > b.sterren || (a.sterren === b.sterren && a.deel > b.deel)) beste[a.doel] = a; }
  const som = (k) => Object.values(beste).reduce((t, a) => t + a[k], 0);
  return { sterren: som("sterren"), deel: Math.round((som("deel") / Math.max(1, n)) * 1000) / 1000, beste };
}
// Wie wint: "a", "b" of "" (gelijk). Eerst de sterren, dan hoeveel leven eraf ging.
export const winnaar = (a, b) => (a.sterren !== b.sterren ? (a.sterren > b.sterren ? "a" : "b") : a.deel !== b.deel ? (a.deel > b.deel ? "a" : "b") : "");
