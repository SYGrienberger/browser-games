import { el, klassen } from "../../../kern/dom.js";
import { icoon } from "../../pixel.js";

// Een tabel met getallen onder een kop. rijen: [label, waarde, { uitleg, beter }]; beter: true (▲), false
// (▼) of null (geen verschil).
export const stattabel = (titel, rijen) => el("table", { className: "stattabel" },
  el("tr", { className: "sectie" }, el("td", { colSpan: 2, textContent: titel })),
  ...rijen.map(([label, waarde, { uitleg = "", beter = null } = {}]) => el("tr", { title: uitleg }, el("td", { textContent: label }),
    el("td", {}, `${waarde}`, beter == null ? null : el("span", { className: beter ? "beter" : "slechter", textContent: beter ? " ▲" : " ▼" })))));
// Tabellen naast elkaar, in kolommen als er plek is.
export const stattabellen = (...k) => el("div", { className: "statblokken" }, ...k);
// Een losse regel met wat iets erbij geeft. soort: "" (groen), "kenmerk", "sier" (grijs, geen effect) of "oud" (rood: het werkt minder goed).
// Met icoon en uitleg is het een vaardigheid die iets je geeft (goud).
export const bonusregel = (tekst, soort = "", { icoon: ic = null, uitleg = "" } = {}) =>
  el("div", { className: klassen("ibonus", ic && "vaardig", soort), title: uitleg }, ic ? icoon(ic, 1.5) : null, ic ? el("span", { textContent: tekst }) : tekst);
