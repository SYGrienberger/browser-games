// Het terrein in beeld (spel/strijd/terrein.js): de vakken op de grond in 3D (terreinstukken.js), de mist, en een bordje met
// wat het doet. Het beeld volgt de gebeurtenissen, niet de motor: die is soms al een zet verder.
import { el } from "../../kern/dom.js";
import { GROND } from "../../kern/podium.js";
import { TERREINEN } from "../../data/terrein.js";
import { icoon } from "../../ui/pixel.js";
import { drukknop } from "../../ui/onderdelen.js";
import { metSchaduw } from "../../kern/ruimte/figuren.js";
import { STUK, palissade } from "./terreinstukken.js";

const ROTS = 12;                                           // zo hoog sta je op de rots, in podiumpixels

export function maakTerreinBeeld(B) {
  const T = B.g.terrein; if (!T) { B.terrein = null; return; }
  const D = TERREINEN[T.id], x = (v) => 64 + v * 64, R = B.ruimte;
  const sluier = T.id === "mist" ? el("div", { className: "mistsluier" }) : null; if (sluier) B.stage.append(sluier);
  const bord = drukknop({ klas: "terreinbord", titel: `${D.kort} ${D.tip}`, naam: D.naam, onclick: () => B.roep(D.kort) }, icoon(D.icoon, 1), D.naam);
  B.stage.append(bord);
  let vakken = structuredClone(T.vakken), stukken = [];
  const rand = B.BREED / 2 / 87 + 6;                       // het water loopt door tot voorbij het veld
  const bouw = () => {
    for (const s of stukken.splice(0)) s.weg();
    for (const v of vakken) {
      const maak = STUK[v.soort]; if (!maak) continue;
      const s = maak({ links: v.x === 0 ? rand : 0, rechts: v.x === B.g.baan - 1 ? rand : 0 }), p = R.meter(x(v.x));
      s.g.position.x = p.x; if (s.plat) R.grond.add(s.g); else R.los.add(metSchaduw(s.g)); stukken.push({ ...s, weg: () => s.g.removeFromParent() });
    }
  };
  const palen = []; bouw(); if (T.id === "palissade") for (const [px, k] of [[8, 1], [B.BREED - 8, -1]]) { const g = palissade(k); g.position.x = R.meter(px).x; R.los.add(metSchaduw(g)); palen.push(g); }
  B.terrein = {
    zet(e) { if (e.vakken) { vakken = e.vakken; bouw(); } sluier?.classList.toggle("dicht", !!e.mist); bord.classList.toggle("nu", !!e.mist); },
    // waar je op staat als het geen gewone grond is (sporen.js): "modder", "water" of niets
    soort: (px) => vakken.find((v) => Math.abs(px - x(v.x)) < 32)?.soort,
    // elk beeld (camera.js): wat beweegt, beweegt; wie op de rots staat, staat hoger
    frame(nu) {
      for (const s of stukken) s.leef?.(nu / 1000);
      const r = vakken.find((v) => v.soort === "rots"); if (!r) return;
      for (const [id, f] of Object.entries(B.F)) if ((B.g.s[id].grootte ?? 1) === 1) { const ver = Math.abs(f.x - x(r.x)); f.grond = GROND - Math.round(ROTS * Math.max(0, Math.min(1, (40 - ver) / 14))); }
    },
    // een andere plek in het verhaal: daar ligt dit niet
    weg() { vakken = []; bouw(); for (const g of palen.splice(0)) g.removeFromParent(); sluier?.remove(); bord.remove(); for (const f of Object.values(B.F)) f.grond = GROND; },
    x,
  };
}
