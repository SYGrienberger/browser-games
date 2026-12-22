import { el, vulMet } from "../../../kern/dom.js";

export function indeling(scherm) {
  const zone = (k) => el("div", { className: `zone ${k}` });
  // beeld: een lege plek waar staand het podium komt (onder de balk); podium() meet hem op
  const Z = { links: zone("links"), rechts: zone("rechts"), beeld: zone("beeld"), paneel: zone("paneel"), rail: zone("rail"), onder: zone("onder") };
  scherm.append(el("div", { className: "ui" }, Z.links, Z.rechts, Z.beeld, Z.paneel, Z.rail, Z.onder));
  return Z;
}
// Vervang wat er in een zone staat (null en false worden overgeslagen).
export const zet = (zone, ...kids) => vulMet(zone, ...kids);
// Iets wat alleen staand (telefoon rechtop) in beeld komt.
export const alleenStaand = (e) => { e.classList.add("alleenstaand"); return e; };
