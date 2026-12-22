import { el, vulMet } from "../../../kern/dom.js";
import { knop } from "../knop/knop.js";

// Een paneel naast je strijder, met een kop en een inhoud (scrollt alleen als het echt niet past).
// kant: "links" of "rechts". sluit: als je het mag wegklikken (✕). Geeft { el, kop, vul, weg }.
export function zijpaneel(scherm, { kant = "links", titel = "", sluit = null } = {}) {
  const kop = el("div", { className: "zpkop" }), inhoud = el("div", { className: "zpinhoud" });
  const p = el("div", { className: `zijpaneel ${kant}` }, kop, inhoud);
  for (const t of ["click", "pointerdown"]) p.addEventListener(t, (e) => e.stopPropagation());
  const zetKop = (t, ...extra) => vulMet(kop, el("b", { textContent: t }), extra, sluit ? knop("", sluit, { icoon: "sluit", titel: "Sluiten", klas: "zpsluit" }) : null);
  zetKop(titel);
  (scherm.querySelector(":scope > .ui > .paneel") ?? scherm).append(p);
  return { el: p, kop: zetKop, vul: (...k) => { const y = inhoud.scrollTop; vulMet(inhoud, k); inhoud.scrollTop = y; }, inhoud, weg: () => p.remove() };
}
