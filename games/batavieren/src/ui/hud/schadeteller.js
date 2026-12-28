// De teller bij de stropop: wat je klappen doen. Je sleept hem waar je wilt (ui/sleepbaar.js). Op een telefoon is het een
// smalle strook met je laatste en gemiddelde klap; een tik op de kop klapt alles uit (op de computer: in).
// Geeft { tel(schade, raak) }. stop(): de knop terug naar het kamp.
import { el, vulMet } from "../../kern/dom.js";
import { isApp } from "../../kern/app.js";
import { bijVertrek } from "../../kern/schermen.js";
import { drukknop } from "../onderdelen.js";
import { sleepbaar } from "../sleepbaar.js";

const OPEN = "batavieren-schadeteller";
export function maakSchadeteller(stage, stop) {
  let slagen = 0, raak = 0, som = 0, hoogst = 0, laatst = "-";
  let open = (localStorage.getItem(OPEN) ?? (isApp ? "dicht" : "open")) === "open";
  const vak = el("dl"), pijl = el("i"), kop = drukknop({ klas: "schadekop", onclick: () => { open = !open; localStorage.setItem(OPEN, open ? "open" : "dicht"); teken(); } }, el("span", { textContent: "⠿" }), "SCHADE", pijl);
  const e = el("div", { className: "schadeteller", title: "Sleep om te verplaatsen" }, kop, vak, drukknop({ klas: "stoppen", onclick: stop, toets: "k" }, "Stoppen"));
  function teken() {
    const rijen = [["Laatste", laatst], ["Gemiddeld", raak ? (som / raak).toFixed(1) : "-"], ["Hoogste", hoogst || "-"], ["Raak", slagen ? `${raak}/${slagen}` : "-"], ["Totaal", som]];
    e.classList.toggle("dicht", !open); pijl.textContent = open ? "−" : "+"; kop.title = open ? "Kleiner maken" : "Alles laten zien"; kop.ariaExpanded = `${open}`;
    vulMet(vak, (open ? rijen : rijen.slice(0, 2)).map(([k, v]) => el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: `${v}` }))));
  }
  teken(); stage.append(e);
  const plek = sleepbaar(e, { naam: "schade", x: 0.5, y: 0.22 });
  const rechtop = matchMedia("(orientation: portrait)"); rechtop.addEventListener("change", plek.lees); bijVertrek(() => rechtop.removeEventListener("change", plek.lees));
  return { tel(schade, is) { slagen++; if (is) { raak++; som += schade; hoogst = Math.max(hoogst, schade); laatst = schade; } else laatst = "mis"; teken(); } };
}
