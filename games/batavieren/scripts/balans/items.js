// Hoofdstuk 6: de spullen die nu in het spel zitten, met de echte motor.
import { p, pc, SNEL, tabel, eis } from "./schrijf.js";
import { PUNTEN, BASIS, TEGEN, REGELS, rekenSpel, AANVALLERS } from "./spel.js";

export async function items() {
  // ── 6. de spullen die nu in het spel zitten ────────────────────────────────────────────────
  p("## 6. Spullen in het spel (echte motor)");
  p();
  p(`Elk item uit \`data/items.js\` op een strijder met ${PUNTEN} punten in elke stat in een leren basisuitrusting (${Object.values(BASIS).join(", ")}); alleen dat ene slot verschilt. Winstkans tegen ${Object.keys(TEGEN).length} vaste tegenstanders. Regels: duurder mag hooguit ${pc(REGELS.marge)} zwakker zijn dan ${REGELS.prijsVerschil}+ sestertii goedkoper in hetzelfde slot, en niets uit gebied 1 en 2 wint gemiddeld meer dan ${pc(REGELS.max)}. De tegenstanders dragen spullen uit gebied 1 en 2; wat later te koop is, mag per gebied ${pc(REGELS.perGebied)} vaker winnen, en de wapens van een gebied winnen gemiddeld minstens ${pc(REGELS.stap)} vaker dan die van het vorige (dicht bij de 100% telt een kleinere stap).`);
  p();
  {
    const r = await rekenSpel(SNEL ? 100 : 200);
    for (const slot of new Set(r.items.map((i) => i.slot))) {
      p(`### ${slot[0].toUpperCase() + slot.slice(1)}`);
      p();
      tabel(["Item", "Prijs", ...Object.keys(TEGEN), "Gemiddeld"], r.items.filter((i) => i.slot === slot).sort((a, b) => a.prijs - b.prijs).map((i) => [i.naam, i.prijs, ...i.tegen.map(pc), `**${pc(i.gem)}**`]));
    }
    p("### Pantser tegen zwaard of knots");
    p();
    p(`Een strijder met hasta en een volle pantserset tegen een tegenstander zonder pantser met alleen een zwaard (${AANVALLERS.zwaard.join(", ")}) of alleen een knots (${AANVALLERS.knots.join(", ")}). Voordeel = winstkans min die zonder pantser (${pc(r.kaal.zwaard)} tegen zwaard, ${pc(r.kaal.knots)} tegen knots). Eisen: elke set gemiddeld ≥ ${pc(REGELS.telt)} voordeel; metaal ≥ ${pc(REGELS.counter)} meer voordeel tegen zwaarden dan tegen knotsen; gewatteerd tegenover leer samen ≥ ${pc(REGELS.wambuis)} beter tegen knotsen dan tegen zwaarden.`);
    p();
    const sg = (x) => `${x >= 0 ? "+" : "−"}${pc(Math.abs(x))}`;
    tabel(["Set", "Stukken", "tegen zwaard", "tegen knots", "Gemiddeld", "Zwaard − knots"], r.pantser.map((x) => [x.naam, Object.values(x.set).join(", "), sg(x.voor.zwaard), sg(x.voor.knots), `**${sg(x.gem)}**`, sg(x.verschil)]));
    for (const f of r.fouten) eis(false, f);
    for (const k of r.opgelost) p(`ℹ ${k} staat in scripts/balans/bekend.js maar klopt nu: haal hem weg.`);
    if (r.opgelost.length) p();
  }
}
