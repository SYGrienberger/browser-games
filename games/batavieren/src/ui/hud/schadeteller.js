// De teller bij de stropop: wat je klappen doen. Geeft { tel(schade, raak) }. stop(): de knop terug naar het kamp.
import { el, vulMet } from "../../kern/dom.js";
import { drukknop } from "../onderdelen.js";

export function maakSchadeteller(stage, stop) {
  let slagen = 0, raak = 0, som = 0, hoogst = 0, laatst = "-";
  const vak = el("dl"), e = el("div", { className: "schadeteller" }, el("b", { textContent: "JE SCHADE" }), vak, drukknop({ klas: "stoppen", onclick: stop, toets: "k" }, "Stoppen"));
  const teken = () => vulMet(vak, [["Laatste", laatst], ["Gemiddeld", raak ? (som / raak).toFixed(1) : "-"], ["Hoogste", hoogst || "-"], ["Raak", slagen ? `${raak}/${slagen}` : "-"], ["Totaal", som]].map(([k, v]) => [el("dt", { textContent: k }), el("dd", { textContent: `${v}` })]));
  teken(); stage.append(e);
  return { tel(schade, is) { slagen++; if (is) { raak++; som += schade; hoogst = Math.max(hoogst, schade); laatst = schade; } else laatst = "mis"; teken(); } };
}
