// Nadruk op wat telt. Een harde klap laat alles heel even stilstaan, en de camera schiet een stukje naar voren. De klap
// die het gevecht beslist, gaat in slow motion: de camera komt dichterbij, tot de verliezer op de grond ligt.
// De klok zelf zit in kern/dom.js (houdStil, zetTraag); de camera leest dichtbij() elk beeld (regie.js).
import { houdStil, zetTraag } from "../../kern/dom.js";
import { stilBeeld } from "../../ui/telop.js";
import * as S from "../../kern/geluid.js";

const STIL = { zwaar: 80, crit: 120, voltreffer: 120, slot: 230 };      // zo lang staat alles stil (ms)
const UITHAAL = 0.55, TRAAG = 0.35, VAL = 0.5;             // slow motion: de uithaal, het moment na de klap en de val
const STOOT = 0.13, DICHT = 0.2, BRUL = 0.12;                           // zoveel dichterbij: even bij een klap, en zolang de laatste klap duurt

// De klap waar iemand van neergaat en het gevecht mee klaar is, in de gebeurtenissen van één zet (of niets: gif, vuur).
export function beslissend(ev) {
  const i = ev.findIndex((e) => e.type === "ko" && e.winnaar); if (i < 0) return null;
  return ev.slice(0, i).findLast((e) => ["aanval", "schop"].includes(e.type) && e.doel === ev[i].wie && e.raak) ?? null;
}

export function maakNadruk(B) {
  const rustig = stilBeeld();                              // minder beweging: dan schiet de camera niet mee
  let valt = false, stoot = null, wil = 0, dicht = 0;
  B.nadruk = {
    // wat er net aankwam (animaties/treffer.js): hoe harder, hoe langer alles stilstaat
    klap(e) {
      const laatste = e === B.slotklap;
      if (!laatste && (!e.raak || e.geblokt)) return;
      const ms = laatste ? STIL.slot : Math.max(e.soort === "zwaar" ? STIL.zwaar : 0, e.crit ? STIL.crit : 0, e.graad === "voltreffer" ? STIL.voltreffer : 0);
      if (!ms) return;
      houdStil(ms); stoot = { t0: performance.now(), k: (STOOT * Math.min(1.3, ms / 100)) };
      if (laatste) { zetTraag(TRAAG); setTimeout(() => { if (B.slotklap === e && !valt) zetTraag(0.9); }, ms + 420); S.speel("inslag", { vol: 0.9, toon: 0.5 }); }
    },
    // de laatste klap begint: langzaam, en van dichtbij als ze bij elkaar staan
    slot(e) {
      const f = B.F[e.wie], d = B.F[e.doel];
      valt = false; zetTraag(UITHAAL); if (Math.abs(f.x - d.x) < 230) { wil = DICHT; B.regie.shot("slot", B.g.s[e.wie].team); }
    },
    // iemand schreeuwt de ander uit (animaties/uitdagen.js): dichterbij zolang het duurt, met een stoot bij de schreeuw
    brul(aan) { wil = aan ? BRUL : 0; if (aan) stoot = { t0: performance.now(), k: STOOT }; },
    valt() { valt = true; if (B.slotklap) zetTraag(VAL); },
    // hij ligt: alles gaat weer gewoon, en het publiek barst los (publiek.js)
    los() { zetTraag(1); wil = 0; },
    gewoon() { zetTraag(1); wil = 0; B.slotklap = null; },
    // hoeveel de camera dichterbij staat dan hij zou staan (0 = niet)
    dichtbij(nu, dt) {
      if (rustig) return 0;
      dicht += (wil - dicht) * (1 - Math.exp(-dt * (wil ? 3 : 1.6)));
      const t = stoot ? (nu - stoot.t0) / 1000 : 9, s = t < 0.06 ? Math.max(0, t / 0.06) : Math.max(0, 1 - (t - 0.06) / 0.45) ** 2;
      return dicht + (stoot?.k ?? 0) * s * (1 - dicht * 2);
    },
  };
}
