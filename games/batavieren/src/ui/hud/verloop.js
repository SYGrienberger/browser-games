// Het verloop linksonder (alleen op de computer): de laatste gebeurtenissen in woorden. Klik = in- of
// uitklappen, dat blijft bewaard. Geeft { regel(html, klas) }, of null op een telefoon. html gaat door
// opmaak(): namen van spelers eerst door esc().
import { el, opmaak } from "../../kern/dom.js";
import { isApp } from "../../kern/app.js";

const DICHT = "batavieren-verloop", MAX = 7;
export function maakVerloop(stage) {
  if (isApp) return null;
  const lijst = el("ol"), dicht = localStorage.getItem(DICHT) === "dicht";
  const e = el("div", { className: `verloop${dicht ? " dicht" : ""}`, title: "Wat er gebeurde (klik om in of uit te klappen)" }, el("b", { textContent: "VERLOOP" }), lijst);
  e.onclick = () => localStorage.setItem(DICHT, e.classList.toggle("dicht") ? "dicht" : "open");
  stage.append(e);
  return { regel(html, klas) { lijst.append(el("li", { className: klas }, opmaak(html))); while (lijst.children.length > MAX) lijst.firstChild.remove(); } };
}
