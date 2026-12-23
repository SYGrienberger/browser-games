import { el } from "../../../kern/dom.js";
import { bijBewaren } from "../../../kern/opslag.js";
import { bijVertrek } from "../../../kern/schermen.js";
import { icoon } from "../../pixel.js";

// Je geld: een munt met het bedrag. Werkt zichzelf bij als er iets gekocht of gewonnen wordt
// (bij elke bewaar()) en laat dan kort zien hoeveel erbij of eraf ging.
export function geld(save) {
  const n = el("b", { textContent: save.goud }), e = el("div", { className: "geld", title: "Sestertii" }, icoon("munt", 2), n);
  let nu = save.goud;
  const stop = bijBewaren((s) => {
    if (s.goud === nu) return;
    const d = s.goud - nu; nu = s.goud; n.textContent = nu;
    e.classList.remove("op", "af"); void e.offsetWidth; e.classList.add(d > 0 ? "op" : "af");
    const z = el("i", { className: "delta", textContent: `${d > 0 ? "+" : "−"}${Math.abs(d)}` });
    e.querySelector(".delta")?.remove();             // twee keer snel na elkaar: alleen de laatste
    e.append(z); setTimeout(() => z.remove(), 1200);
  });
  bijVertrek(stop);
  return e;
}
