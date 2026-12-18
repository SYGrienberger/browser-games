// Proloog: in het donker, dan wakker worden in het bos. Daarna de karaktermaker (je spiegelbeeld).
import { el, wait, tween, ease, app } from "../kern/dom.js";
import { registreer, hier, ga } from "../kern/schermen.js";
import { podium } from "../kern/podium.js";
import { verteller } from "../kern/verteller.js";
import { PROLOOG } from "../data/verhaal.js";
import { knop } from "../ui/onderdelen.js";
import * as S from "../kern/geluid.js";

registreer("proloog", async () => {
  const actief = hier();
  const { wrap, stage, scherm, ui } = podium("/bg/bos2.webp");
  S.sfeer("bos");
  const bg = stage.querySelector("img.bg");
  const lid = [el("div", { className: "ooglid boven" }), el("div", { className: "ooglid onder" })];
  const zwart = el("div", { className: "zwart" });
  stage.append(...lid, zwart);
  const V = verteller(stage, scherm);
  ui.rechts.prepend(knop("Overslaan", () => V.slaOver(), { klas: "overslaan", toets: "o" }));
  app().replaceChildren(wrap);
  const doorgaan = () => actief() && !V.vlug;
  const ogen = (open, ms) => { const van = lid.open ?? 0; return tween(ms, (t) => { lid.open = van + (open - van) * ease(t); lid[0].style.transform = `translateY(${-lid.open * 100}%)`; lid[1].style.transform = `translateY(${lid.open * 100}%)`; }); };
  for (const r of PROLOOG.donker) { if (doorgaan()) await V.zeg(r); }
  if (doorgaan()) {
    V.weg();
    bg.style.filter = "blur(4px) brightness(0.55)"; zwart.style.opacity = 0;
    await wait(600);
    await ogen(0.25, 700); await ogen(0, 350); await wait(300);
    await ogen(0.5, 600); await ogen(0.1, 250);
    bg.style.filter = "blur(1px) brightness(0.85)";
    await ogen(1, 900);
    bg.style.filter = "";
  }
  for (const r of PROLOOG.wakker) { if (doorgaan()) { await V.zeg(r); if (r.startsWith("…")) await wait(700); } }
  if (actief()) ga("maker", { proloog: true });
});
