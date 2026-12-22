// De vijanden als knoppen bij de aanvallen, in de HUD en op het pult.
import { el, vulMet } from "../../kern/dom.js";
import { drukknop, meter } from "../onderdelen.js";

// De vijanden als knoppen: wie je aanvalt. zet(doelen): [{ id, naam, hp, maxHp, afstand, ver, samen, aan }],
// of leeg als er niets te kiezen is. kies({ doel }).
export function doelRij(kies, cls = "doelen") {
  const rij = el("div", { className: cls });
  return {
    rij,
    zet(doelen = []) {
      rij.style.display = doelen.length > 1 ? "" : "none";
      vulMet(rij, doelen.map((d) => {
        const leven = meter({ klas: "dleven" }); leven.zet(d.hp / d.maxHp);
        return drukknop({ klas: `doelk${d.aan ? " aan" : ""}${d.ver ? " ver" : ""}`, titel: `Val ${d.naam} aan, ${d.afstand} ${d.afstand === 1 ? "vak" : "vakken"} van je af (Tab wisselt)${d.samen ? ": een bondgenoot raakte hem net, je klap doet meer" : ""}`,
          stil: true, onclick: () => kies({ doel: d.id }) },
          el("b", { textContent: d.naam }), el("small", { className: d.samen && !d.ver ? "goed" : "", textContent: d.ver ? "te ver" : d.samen ? "samen!" : `${d.hp}` }), leven.el);
      }));
    },
  };
}
