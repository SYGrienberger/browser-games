// Het tempo van een gevecht: gewoon of dubbel zo snel (knop bovenin, of V). Alleen de beelden gaan sneller;
// nadenken mag zo lang je wilt, en de verteller praat gewoon door. Onthouden per apparaat (kern/instellingen.js).
import { zetTempo } from "../../kern/dom.js";
import { instelling, zet } from "../../kern/instellingen.js";
import { drukknop } from "../../ui/onderdelen.js";

const VLUG = 2;
// voer f uit op het gekozen tempo; daarna gaat alles weer gewoon, ook als er iets misgaat
export async function opTempo(f) {
  zetTempo(instelling("vlug") ? VLUG : 1);
  try { return await f(); } finally { zetTempo(1); }
}
export function maakTempo(B) {
  const knop = drukknop({ klas: "tempoknop", titel: "Tempo van het gevecht (V)", naam: "Tempo van het gevecht", onclick: () => B.wisselTempo() });
  const toon = () => { const aan = instelling("vlug"); knop.textContent = aan ? "2×" : "1×"; knop.classList.toggle("aan", aan); knop.setAttribute("aria-pressed", String(aan)); };
  B.wisselTempo = () => { zet("vlug", !instelling("vlug")); toon(); };
  toon(); B.stage.append(knop);
}
