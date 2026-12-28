// "Trek het beste aan": wat je van alles in je tas het beste kunt dragen, met hetzelfde oordeel als de + en − (weegt.js).
// Alleen wat je mag dragen, en nooit iets waardoor een move die je meeneemt niet meer werkt. Geen scherm nodig.
import { itemVan, exemplaar } from "../../spel/inventaris.js";
import { eisMist } from "../../spel/level.js";
import { gekozenMoves, past } from "../../spel/moves.js";
import { draagtNu } from "../../spel/winkel.js";
import { gewicht } from "./weegt.js";

const RONDES = 4, SETSTUKKEN = 2;      // hoogstens zo vaak alles langs; vanaf zoveel stukken doet een set iets
export function besteAan(save) {
  const werkt = gekozenMoves(save).filter((id) => past(id, draagtNu(save))), mag = (aan) => { const c = draagtNu(save, aan); return werkt.every((id) => past(id, c)); };
  const kan = save.inventaris.filter((x) => !eisMist(save, itemVan(x).eis).length);
  // van hetzelfde ding alleen het hoogste level zonder eigen betovering: honderden gelijke dingen hoef je niet te wegen
  const uniek = new Map();
  for (const x of kan) { const k = `${x.basis}|${x.zeldzaam ?? ""}|${JSON.stringify([x.mods ?? 0, x.extra ?? 0])}`, y = uniek.get(k); if (!y || (x.niveau ?? 0) > (y.niveau ?? 0)) uniek.set(k, x); }
  const lijst = [...uniek.values()], sets = new Map();
  for (const x of lijst) { const s = itemVan(x).set; if (s) sets.set(s, { ...sets.get(s), [itemVan(x).slot]: x.uid }); }

  // per plek het beste, steeds opnieuw tot er niets meer verandert
  function klim(aan) {
    let nu = gewicht(save, aan);
    for (let r = 0, anders = true; r < RONDES && anders; r++) {
      anders = false;
      for (const x of lijst) {
        const slot = itemVan(x).slot; if (aan[slot] === x.uid) continue;
        const straks = { ...aan, [slot]: x.uid }, w = gewicht(save, straks);
        if (w > nu + 0.001 && mag(straks)) { aan = straks; nu = w; anders = true; }
      }
    }
    return [nu, aan];
  }
  // een set telt pas met genoeg stukken: probeer daarom ook eens met elke set helemaal aan te beginnen
  const begin = [{ ...save.aan }, ...[...sets.values()].filter((s) => Object.keys(s).length >= SETSTUKKEN).map((s) => ({ ...save.aan, ...s })).filter(mag)];
  return begin.map(klim).reduce((a, b) => (b[0] > a[0] + 0.001 ? b : a))[1];
}
// De dingen die daarvoor aan moeten.
export const beterAan = (save, aan = besteAan(save)) => Object.entries(aan).filter(([slot, uid]) => save.aan[slot] !== uid).map(([, uid]) => exemplaar(save, uid));
