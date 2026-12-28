import { el } from "../../../kern/dom.js";
import { instelling, zet, opWijziging } from "../../../kern/instellingen.js";
import * as S from "../../../kern/geluid.js";
import { drukknop } from "../knop/knop.js";
import { uitlegregel } from "../tekst/tekst.js";

// Drie streepjes die op en neer gaan zolang er iemand praat, en een knopje voor wie liever leest. Eén tik en de tekst
// staat er voortaan altijd bij (instelling "ondertitels").
export const praatgolf = () => el("span", { className: "praatgolf", ariaHidden: "true" }, el("i"), el("i"), el("i"));
export const leesMee = () => drukknop({ klas: "leesmee", titel: "Lees de tekst mee (weer uit: Menu, Tekst bij stemmen)", stil: true, onclick: () => zet("ondertitels", true) }, "Tekst");

// Regels die worden uitgesproken in plaats van opgeschreven. Een regel zonder opname, of met het geluid uit, staat er gewoon
// als tekst. Speelt af zodra het in beeld is; stopt als het weg is. Geeft het element, met klaar (een belofte: uitgepraat).
const luistert = new Set();
opWijziging((k) => { if (k === "ondertitels") for (const f of [...luistert]) f(); });
let nu = 0;
export function spraak(...regels) {
  const rijen = regels.flat().filter(Boolean).map((tekst) => ({ tekst, e: uitlegregel(tekst) }));
  const nog = drukknop({ klas: "leesmee", titel: "Hoor het nog eens", onclick: () => speel() }, "Nog eens"), golf = praatgolf();
  const balk = el("div", { className: "spraakbalk" }, golf, nog, leesMee()), doos = el("div", { className: "spraak" }, balk, rijen.map((r) => r.e));
  const teken = () => {
    if (!doos.isConnected && doos.gestart) return luistert.delete(teken);
    for (const r of rijen) r.e.hidden = !!r.stem && !instelling("ondertitels");
    balk.hidden = !rijen.some((r) => r.e.hidden);
  };
  async function speel() {
    const mijn = ++nu; doos.gestart = true; luistert.add(teken);
    for (const r of rijen) r.stem = S.kanSpreken(r.tekst);
    teken(); doos.classList.add("praat");
    for (const r of rijen) {
      if (mijn !== nu || !doos.isConnected) break;
      if (!(await S.zeg(r.tekst)) && mijn === nu) { r.stem = false; teken(); }
    }
    doos.classList.remove("praat");
  }
  doos.klaar = Promise.resolve().then(speel);
  return doos;
}
// Weg met de kaart: niemand praat meer door.
export const zwijg = () => { nu++; S.stil(); };
