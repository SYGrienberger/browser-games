// Op reis, voor beide kaarten: de handeling, de wandeling in beeld, en wat er aan het eind gebeurt.
import { ga } from "../../kern/schermen.js";
import { save } from "../../kern/opslag.js";
import { handel, Nee } from "../../kern/handel.js";
import { HINDER, gaVerder, opnieuw, leven } from "../../kern/tocht.js";
import { balk, chip, chips } from "../../ui/onderdelen.js";
import { valKans, levenNu } from "../../spel/reizen.js";
import { inBuidel } from "../../spel/proviand.js";
import { toonOnderweg } from "./onderweg.js";
import { wegpraat } from "../kamp/maat.js";
import * as S from "../../kern/geluid.js";

export const gevaar = (doel) => { const k = Math.round(valKans(save, doel) * 100); return k ? `${k}% kans op een hinderlaag` : "Veilig"; };
// Hoe je ervoor staat, bovenin het paneel.
export const toestand = () => { const { hp, max } = levenNu(save), n = save.tocht.drank;
  return [balk("Leven", hp / max, `${hp}/${max}`, "Je leven blijft zo tot je slaapt in een kamp, of iets eet."), chips(chip(`${n} ${n === 1 ? "drankje" : "drankjes"}`, n ? "groen" : "rood"), inBuidel(save) ? chip(`${inBuidel(save)} in je buidel`, "groen", "Dranken en runenstenen voor in een gevecht") : null, save.tocht.maag ? chip(`Volle maag: +${Math.round(max * save.tocht.maag)}`, "goud", "Zoveel extra leven in je volgende gevecht") : null)]; };
export const regelLeven = () => { const n = save.tocht.drank; return `leven ${leven()} · ${n} ${n === 1 ? "drankje" : "drankjes"}`; };

// doel: { naar } of { gebied }; punten: de route; aan(): je bent er.
export async function ga_op_reis(K, doel, punten, actief, aan) {
  let r;
  try { r = handel("reis", doel); } catch (e) { if (e instanceof Nee) return opnieuw(e.message); throw e; }
  S.speel("ritsel", { vol: 0.5 });
  wegpraat(K.scherm, r);
  await K.loop(punten, { tot: r.val ? 0.55 : 1, actief });
  if (!actief()) return;
  if (r.weg) return toonOnderweg(K.scherm, (u) => { if (actief()) u?.val ? gaVerder() : aan(); });
  if (!r.val) return aan();
  S.speel("grom", { vol: 0.9 });
  await K.roep("HINDERLAAG!", "er springt iemand op het pad");
  if (actief()) ga("ontmoeting", save.tocht.gebied, HINDER);
}
