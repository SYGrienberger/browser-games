// Het venster "Het veld": wat er gebeurde, beurt voor beurt, en hoe iedereen ervoor staat. Kent het gevecht niet:
// gegevens() geeft wat er nu is, en bij() ververst een venster dat openstaat (in een raid gaat het gevecht door).
//   { beurten: [{ naam, kant, schade, regels: [html] }], strijders: [{ naam, kant, hp, maxHp, sta, maxSta, neer, toestanden }], veld: [[naam, uitleg]] }
// html gaat door opmaak(): namen van spelers eerst door esc().
import { el, opmaak, vulMet } from "../../kern/dom.js";
import { chip, chips, tabs, venster } from "../onderdelen.js";

const DELEN = [["verloop", "Verloop"], ["stand", "Wie en waar"]];
const beurt = (b) => el("section", { className: `veldbeurt ${b.kant}` },
  el("header", {}, el("b", { textContent: b.naam }), b.schade ? el("em", { textContent: `${b.schade} schade` }) : null),
  ...b.regels.map((r) => el("p", {}, opmaak(r))));
const strijder = (x) => el("section", { className: `veldbeurt ${x.kant}` },
  el("header", {}, el("b", { textContent: x.naam }), el("em", { textContent: x.neer ? "ligt neer" : `${x.hp}/${x.maxHp} leven` })),
  x.neer ? null : [el("p", { textContent: `Uithouding ${x.sta}/${x.maxSta}${x.toestanden.length ? "" : " · niets bijzonders"}` }),
    ...x.toestanden.map((t) => el("div", { className: "veldstaat" }, chips(chip(t.tekst, t.klas === "open" ? "rood" : "groen")), el("p", { textContent: t.uitleg })))]);

export function maakVeld(scherm, gegevens) {
  let L = null, deel = "verloop";
  const vak = el("div", { className: "veldvak" }), kop = el("div", { className: "veldkop" });
  // de tabbladen alleen als je er een kiest: anders verlies je een tik die net bezig is
  const kies = (id) => { deel = id; vulMet(kop, tabs(DELEN, deel, kies)); teken(); vak.scrollTop = 0; };
  function teken() {
    const d = gegevens(), y = vak.scrollTop;
    vulMet(vak, deel === "verloop"
      ? d.beurten.length ? d.beurten.toReversed().map(beurt) : el("p", { textContent: "Er is nog niets gebeurd." })
      : [d.veld.map(([naam, uitleg]) => el("section", { className: "veldbeurt" }, el("header", {}, el("b", { textContent: naam })), el("p", { textContent: uitleg }))), d.strijders.map(strijder)]);
    vak.scrollTop = y;
  }
  return {
    bij: () => { if (L) teken(); },
    wissel() {
      if (L) return L.sluit();
      L = venster(scherm, "HET VELD", kop, vak); L.bijSluiten(() => { L = null; });
      kies(deel);
    },
  };
}
