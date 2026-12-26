// De kreten in een raid of tweegevecht.
import { el, vulMet } from "../../kern/dom.js";
import { drukknop, kopballon } from "../onderdelen.js";
import { icoon } from "../pixel.js";

// De kreten: een knop met een lijstje, en een tekstballon boven wie roept.
// plek(id): [x, y] boven iemands hoofd. kreten: [{ i, tekst, doel? }]; stuur(i, doel); doel(): { id, naam } van wie je nu gekozen hebt
export function maakKreten(stage, wereld, { F, kreten, stuur, doel, plek }) {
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
    // elke frame: de ballonnen volgen wie roept en blijven in beeld (zo breed is het)
    frame(breed) { for (const [id, b] of Object.entries(ballon)) b.op(...plek(id), [0, breed]); },
    toon(wie, i, naam) {
      const k = kreten.find((k) => k.i === i); if (!k || !F[wie]) return;
      ballon[wie]?.weg();
      const b = ballon[wie] = kopballon(wereld, invul(k, naam ?? "hem"));
      b.op(...plek(wie));
      setTimeout(() => { b.weg(); if (ballon[wie] === b) delete ballon[wie]; }, 3000);
    },
  };
}
