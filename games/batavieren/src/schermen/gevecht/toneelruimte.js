// De 3D-ruimte buiten een gevecht: waar een verhaal verteld wordt (de ontmoeting, de aankomst in een kamp). Dezelfde
// ruimte, camera en het draaiboek als in het gevecht, zonder motor. Geeft B terug: genoeg voor ruimte.js, regie.js en
// kern/ruimte/script.js, met klaar() om weer een gewoon plat podium te worden.
//   F      { id: figuur }: "a" ben jij, "b" je tegenstander, a2 b2 … hun mensen
//   plek   (id) → x waar iemand hoort te staan      kader: vast beeld (standaard past de camera iedereen erin)
//   bij    (nu) → elk beeld erbij
import { bijVertrek } from "../../kern/schermen.js";
import { el } from "../../kern/dom.js";
import { maakScript } from "../../kern/ruimte/script.js";
import { maakRuimte } from "./ruimte.js";
import { maakRegie } from "./regie.js";

export function maakToneelruimte({ stage, zicht, F, plek, kader = null, bij = null }) {
  const wereld = el("div", { className: "wereld" }), bg = stage.querySelector("img.bg"), figs = Object.values(F);
  wereld.append(bg); stage.prepend(wereld); wereld.append(...figs.map((f) => f.schaduw));
  const s = Object.fromEntries(Object.keys(F).map((id) => [id, { id, team: id[0], hp: 1 }]));
  const B = { stage, zicht, wereld, bg, F, figs, plek, kader, BREED: 640, ruim: figs.length > 2 ? 860 : 640, g: { s }, ik: s.a, zonderKnop: true };
  maakRuimte(B); maakRegie(B); maakScript(B);
  let vorig = performance.now(), id = 0, af = false;
  const beeld = (nu) => {
    const dt = Math.min(0.1, (nu - vorig) / 1000); vorig = nu;
    B.regie.frame(nu, dt); B.script.frame(nu); B.ruimte.frame(nu, { doel: null, protagonisten: B.figs }); bij?.(nu);
    id = requestAnimationFrame(beeld);
  };
  id = requestAnimationFrame(beeld);
  bijVertrek(() => cancelAnimationFrame(id));
  if (import.meta.env?.DEV) window.__O = B;
  B.weg = (f) => { const i = B.figs.indexOf(f); if (i >= 0) B.figs.splice(i, 1); f.canvas.remove(); f.schaduw.remove(); };
  // terug naar plat: het platte beeld staat er al onder, de ruimte vervaagt
  B.klaar = () => {
    if (af) return; af = true; B.script.leeg(); bg.hidden = false;
    stage.prepend(bg); for (const f of B.figs) stage.append(f.schaduw);
    stage.classList.remove("ruimte", "draait"); wereld.classList.add("vervaagt");
    setTimeout(() => { cancelAnimationFrame(id); wereld.remove(); }, 450);
  };
  return B;
}
