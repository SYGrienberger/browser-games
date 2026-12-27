import { el } from "../../../kern/dom.js";
import { bijBewaren } from "../../../kern/opslag.js";
import { bijVertrek } from "../../../kern/schermen.js";
import { icoon } from "../../pixel.js";
import { telOp, stilBeeld } from "../../telop.js";

// Je geld: een munt met het bedrag. Werkt zichzelf bij als er iets gekocht of gewonnen wordt
// (bij elke bewaar()) en laat dan kort zien hoeveel erbij of eraf ging. Komt er geld
// bij, dan vliegen er muntjes naar de munt.
export function geld(save) {
  const munt = el("span", { className: "gmunt" }, icoon("munt", 2)), n = el("b", { textContent: save.goud }), e = el("div", { className: "geld", title: "Sestertii" }, munt, n);
  let nu = save.goud;
  const stop = bijBewaren((s) => {
    if (s.goud === nu) return;
    const d = s.goud - nu; telOp(n, nu, s.goud, { ms: 600 }); nu = s.goud;
    if (d > 0) muntjes(munt, d, { hoek: 90, breed: 100 });
    e.classList.remove("op", "af"); void e.offsetWidth; e.classList.add(d > 0 ? "op" : "af");
    const z = el("i", { className: "delta", textContent: `${d > 0 ? "+" : "−"}${Math.abs(d)}` });
    e.querySelector(".delta")?.remove();             // twee keer snel na elkaar: alleen de laatste
    e.append(z); setTimeout(() => z.remove(), 1200);
  });
  bijVertrek(stop);
  return e;
}

// Muntjes die naar het midden van e vliegen (e is position: relative). Hoe meer geld, hoe meer munten.
// hoek: vanwaar, in graden (-90 is boven); breed: hoe ver ze uiteen beginnen; ver: hoe ver weg, in em van e.
export function muntjes(e, bedrag, { hoek = -90, breed = 150, ver = 6, wacht = 0 } = {}) {
  if (stilBeeld() || bedrag < 1) return;
  const n = Math.min(12, 3 + Math.floor(Math.log2(bedrag)));
  for (let i = 0; i < n; i++) {
    const h = ((hoek + (i / (n - 1) - 0.5) * breed) * Math.PI) / 180, r = ver * (0.75 + 0.5 * Math.random());
    const m = el("i", { className: "muntje" }, icoon("munt", 2));
    m.style.cssText = `--mx: ${(Math.cos(h) * r).toFixed(2)}em; --my: ${(Math.sin(h) * r).toFixed(2)}em; animation-delay: ${wacht + i * 60}ms`;
    m.addEventListener("animationend", () => m.remove());
    e.append(m);
  }
}
