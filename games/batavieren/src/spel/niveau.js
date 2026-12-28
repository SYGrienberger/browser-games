// Verbeteren (niveau 0 tot en met MAX_NIVEAU): wat een stap doet en wat hij kost. Puur. De handeling zelf: smeden.js.
// Het lukt altijd. De eerste stappen zijn goedkoop, de laatste kost bijna twee keer het ding zelf: helemaal tot het
// eind is ongeveer vier en een half keer de prijs. Een basisstuk op zijn best is dan zo sterk als een los episch stuk.
// Na een wijziging: npm run balans (hoofdstuk 9).
export const MAX_NIVEAU = 5;
const STAP = [0.3, 0.5, 0.8, 1.2, 1.7];        // de prijs per stap, ten opzichte van het ding
const MIN_PRIJS = 40;                          // een gratis ding rekent alsof het dit kost
export const PER = { schade: 0.05, krit: 0.01, weer: 0.03, houdt: 0.14, blok: 0.04, hp: 0.1, sta: 0.1, spreuk: 0.08 };

const r2 = (x) => Math.round(x * 100) / 100;
export const stapPrijs = (it, n) => (n >= MAX_NIVEAU ? null : Math.max(5, Math.round((Math.max(MIN_PRIJS, it.prijs) * STAP[n]) / 5) * 5));

// De waarden van een ding (inventaris.js: waarden) n stappen beter.
export function maakSterker(w, n) {
  if (w.wapen) {
    // samen (laagste + hoogste) komt er elke stap minstens één bij: zo zie je altijd verschil
    const [a, b] = w.wapen.schade, som = Math.max(a + b + n, Math.round((a + b) * (1 + PER.schade * n))), hoog = Math.round(b * (som / (a + b)));
    w.wapen.schade = [som - hoog, hoog];
    w.wapen.krit = r2(w.wapen.krit + PER.krit * n); }
  if (w.blok != null) w.blok = r2(Math.max(0.05, w.blok * (1 - PER.blok * n)));
  if (w.pantser) {
    for (const k in w.pantser.weer) w.pantser.weer[k] = r2(w.pantser.weer[k] * (1 + PER.weer * n));
    if (w.pantser.houdt) w.pantser.houdt = Math.max(w.pantser.houdt + n, Math.round(w.pantser.houdt * (1 + PER.houdt * n)));
  }
  if (w.bonus.spreuk > 0) w.bonus.spreuk = Math.round(w.bonus.spreuk * (1 + PER.spreuk * n));
  if (w.bonus.hp > 0) w.bonus.hp = Math.round(w.bonus.hp * (1 + PER.hp * n));
  // kleding en sieraden: daar gaat het om de bonus, dus elke stap geeft er minstens één bij
  if (!w.wapen && w.blok == null && !w.pantser?.houdt) w.bonus.sta = Math.max((w.bonus.sta ?? 0) + n, Math.round((w.bonus.sta ?? 0) * (1 + PER.sta * n)));
}
