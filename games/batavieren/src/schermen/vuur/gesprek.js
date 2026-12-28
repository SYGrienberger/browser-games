// Wat er bij het vuur gezegd wordt (schermen/vuur.js speelt het af): hoe je makkers zich voorstellen, wat hij vertelt en vraagt
// en wat jij dan zegt (data/kampvuur.js, data/gesprekken.js), en twee die het niet eens zijn. Een regel is { wie, tekst }:
// wie zonder naam is de verteller, "jij" ben je zelf. T is het toneel: vertel(regels) en kies(opties).
import { save, bewaar } from "../../kern/opslag.js";
import { bijVuur, vuurOpen } from "../../data/kampvuur.js";
import { vraagVan, antwoordOp, samenAan, leesRegel } from "../../data/gesprekken.js";
import { MAKKERS } from "../../data/makkers.js";
import { makkerOp } from "../../data/mening.js";
import { KENNISMAKING, kenMakker } from "../../data/kennismaking.js";
import { probeer } from "./probeer.js";

// alleen wat helemaal tussen aanhalingstekens staat, zegt hij zelf (data/gesprekken.js: vuurStem); bij de rest kijk je wel naar hem
const van = (id, tekst) => ({ wie: /^"[^"]*"$/.test(tekst) ? id : null, bij: id, tekst });
const jij = (O) => ({ wie: "jij", tekst: O.tekst });
const samen = (r) => { const { wie, tekst } = leesRegel(r); return { wie, bij: wie, tekst }; };
const hoort = (id, wie) => (wie === "hij" ? "" : `${MAKKERS[makkerOp(save, wie)].naam} luistert mee`);

export async function stelVoor(T, wie) {
  for (const id of wie) {
    const { rol, regels } = KENNISMAKING[id];
    await T.vertel(regels.map((r) => van(id, r)), { naam: MAKKERS[id].naam, rol });
    if (!T.hier()) return;
    kenMakker(save, id); bewaar();
  }
}
export async function praatMet(T, gebied, id) {
  if (!vuurOpen(save, gebied)) return;
  const M = bijVuur(save, gebied).find((m) => m.id === id), V = M.zwijgt ? null : vraagVan(id, gebied), al = antwoordOp(save, id, gebied);
  const begin = [...M.regels, V?.vraag].filter(Boolean).map((r) => van(id, r));
  await T.vertel(begin); if (!V) return;
  let o = al;
  if (!al) {
    o = await T.kies(["a", "b"].map((k) => ({ id: k, tekst: V.opties[k].tekst, sub: hoort(id, V.opties[k].wie) })), begin.slice(-1));
    if (!o || !probeer("praat", { wie: id, optie: o })) return;
  }
  await T.vertel([jij(V.opties[o]), van(id, V.opties[o].na)]);
}
export async function luisterSamen(T, gebied) {
  const A = samenAan(save, gebied); if (!A) return;
  const al = save.band.samen[gebied]?.optie, regels = A.regels.map(samen);
  await T.vertel(regels);
  let o = al;
  if (!al) {
    o = await T.kies(["a", "b"].map((k, i) => ({ id: k, tekst: A.opties[k].tekst, sub: `${MAKKERS[A.wie[i]].naam} mag je meer` })), regels);
    if (!o || !probeer("samen", { optie: o })) return;
  }
  await T.vertel([jij(A.opties[o]), samen(A.opties[o].na)]);
}
