// Houdt het toestel het bij? De slagschaduwen kosten het meeste tekenwerk: haalt een telefoon de 25 beelden per tel niet,
// dan krijgt iedereen er eerst één in plaats van twee, en daarna weer een rondje. Dat blijft zo tot je het spel herlaadt.
const TRAAG = 40, METEN = 45;                             // milliseconden per beeld, en over hoeveel beelden
let stand = 2, som = 0, n = 0, vorig = 0;

// Hoeveel los spul er door de lucht mag (lucht.js): alles, de helft, of niets. De gloed om figuren (bloom.js) is er alleen bij alles.
export const drukte = () => stand / 2;

// Elk beeld aanroepen → hoeveel slagschaduwen iemand mag krijgen (2, 1 of 0).
export function vaart(nu) {
  const d = nu - vorig; vorig = nu;
  if (d <= 0 || d > 250) return stand;                    // een ander tabblad, of iets dat laadt
  som += d; if (++n < METEN) return stand;
  if (som / n > TRAAG && stand > 0) stand--;
  som = n = 0; return stand;
}
