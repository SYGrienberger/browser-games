import { el, klassen, vulMet } from "../../../kern/dom.js";
import { drukknop } from "../knop/knop.js";

// Een grote tegel naar een plek (winkel, training …): bovenin een beeld, onderin een houten bord met
// de naam en een regel eronder. beeld: url van een achtergrond van 640×360 podiumpixels; focus [x, y]
// en zoom tonen er een uitsnede van (bv. een stukje van het kamp). dicht: met een stempel, maar je
// kunt er wel op tikken. tip: een gele stip, hier is nu iets voor je te doen.
export function tegel(tekst, onclick, { beeld, focus = null, zoom = 3, sub = "", dicht = false, aan = false, tip = false, titel = "", toets = null } = {}) {
  const b = el("div", { className: "tbeeld" });
  b.style.backgroundImage = `url("${beeld}")`;
  if (focus) {
    const w = 640 / zoom, h = 360 / zoom, pct = (v, maat, d) => Math.max(0, Math.min(100, ((v - d / 2) / (maat - d)) * 100));
    b.style.backgroundSize = `${zoom * 100}% auto`;
    b.style.backgroundPosition = `${pct(focus[0], 640, w)}% ${pct(focus[1], 360, h)}%`;
  }
  return drukknop({ klas: klassen("tegel", dicht && "dicht", aan && "on", tip && "tip"), titel: titel || tekst, onclick, toets },
    b, dicht ? el("i", { className: "tstempel", textContent: "DICHT" }) : null,
    el("span", { className: "tbord" }, el("b", { textContent: tekst }), sub ? el("small", { textContent: sub }) : null));
}
// Tegels naar plekken in beeld, alleen staand: daar zijn de bordjes op het podium te klein. Komt in ui.paneel, en
// verdwijnt zolang er een zijpaneel open is. vul(...tegels) zet er andere in.
export function plekken(...tegels) {
  const e = el("div", { className: "plekken" }, ...tegels);
  e.vul = (...k) => vulMet(e, ...k);
  return e;
}
