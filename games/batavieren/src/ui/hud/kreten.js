// De kreten in een raid of tweegevecht.
import { el, vulMet } from "../../kern/dom.js";
import { drukknop, kopballon } from "../onderdelen.js";
import { icoon } from "../pixel.js";

// De kreten: een knop met een lijstje, en een tekstballon boven wie roept.
// kreten: [{ i, tekst, doel? }]; stuur(i, doel); doel(): { id, naam } van wie je nu gekozen hebt
export function maakKreten(stage, wereld, { F, kreten, stuur, doel, boven }) {
  const invul = (k, naam) => k.tekst.replace("{doel}", naam);
  const lijst = el("div", { className: "kreetlijst" });
  const knop = drukknop({ klas: "kreetknop", titel: "Roep iets naar de anderen (C)", label: "C", stil: true, onclick: () => wissel() }, icoon("roep", 1.8));
  const laag = el("div", { className: "kreten" }, knop, lijst);
  function wissel(open = !laag.classList.contains("open")) {
    if (open) vulMet(lijst, kreten.map((k) => drukknop({ stil: true, onclick: () => { wissel(false); stuur(k.i, k.doel ? doel()?.id : undefined); } }, invul(k, doel()?.naam ?? "hem"))));
    laag.classList.toggle("open", open);
  }
  stage.append(laag);
  const ballon = {};
  return {
    wissel,
    // elke frame: de ballonnen volgen wie roept en blijven in beeld (van x0 tot x1)
    frame(x0, x1) { for (const [id, b] of Object.entries(ballon)) b.op(F[id].x, boven(id), [x0, x1]); },
    toon(wie, i, naam) {
      const k = kreten.find((k) => k.i === i); if (!k || !F[wie]) return;
      ballon[wie]?.weg();
      const b = ballon[wie] = kopballon(wereld, invul(k, naam ?? "hem"));
      b.op(F[wie].x, boven(wie));
      setTimeout(() => { b.weg(); if (ballon[wie] === b) delete ballon[wie]; }, 3000);
    },
  };
}
