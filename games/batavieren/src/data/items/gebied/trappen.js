// Per gebied de middelste prijs en de eis bij de smid, en met welke tier hij rekent (sterk: zie reeks.js; vanaf
// gebied 3 één hoger). Voor de reeks van de smid (bouw.js) en de afstandswapens (../afstand.js).
export const TRAPPEN = { 4: { prijs: 380, eis: 6 }, 5: { prijs: 550, eis: 7 }, 6: { prijs: 790, eis: 8 }, 7: { prijs: 1150, eis: 9 }, 8: { prijs: 1650, eis: 10 }, 9: { prijs: 2400, eis: 11 }, 10: { prijs: 3500, eis: 12 } };
const EERST = { 1: { prijs: 70, eis: 0 }, 2: { prijs: 150, eis: 1 }, 3: { prijs: 260, eis: 5 } };
export const trapVan = (T) => ({ ...(TRAPPEN[T] ?? EERST[T]), sterk: T > 2 ? T + 1 : T });
