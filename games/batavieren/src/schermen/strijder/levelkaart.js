// Een tik op je level: je punten uitdelen, één + per stat. Alleen erbij. Opnieuw verdelen, en wat elke stat precies doet,
// staat bij Training in het kamp (ui/training.js). klaar(): na het bevestigen.
import { el } from "../../kern/dom.js";
import { ga } from "../../kern/schermen.js";
import { save } from "../../kern/opslag.js";
import { handel, Nee } from "../../kern/handel.js";
import { STATS, STAT_IDS, MAX_PUNTEN, levelNu, puntenIn, vrijePunten } from "../../spel/level.js";
import { inKamp } from "../../spel/tocht.js";
import { menukaart, menuknoppen, knop, levelBalk, uitlegregel, icoon } from "../../ui/onderdelen.js";
import * as S from "../../kern/geluid.js";

export function levelkaart(scherm, gebied, klaar) {
  const thuis = inKamp(save), L = menukaart(scherm, `LEVEL ${levelNu(save)}`);
  let erbij = {}, fout = "";
  const vrij = () => vrijePunten(save) - Object.values(erbij).reduce((a, b) => a + b, 0), n = (id) => puntenIn(save, id) + (erbij[id] ?? 0);
  function bevestig() {
    try { handel("verdeel", { punten: Object.fromEntries(STAT_IDS.map((id) => [id, n(id)])) }); }
    catch (e) { if (!(e instanceof Nee)) throw e; erbij = {}; fout = e.message; S.speel("blok", { vol: 0.5 }); return teken(); }
    S.speel("juich", { vol: 0.4 }); L.sluit(); klaar();
  }
  function teken() {
    const over = vrij(), iets = Object.keys(erbij).length > 0;
    L.vul(levelBalk(save),
      uitlegregel(fout || (!thuis ? "Punten uitdelen doe je in het kamp." : over ? `Je hebt ${over} ${over === 1 ? "punt" : "punten"} om uit te delen.` : iets ? "Alles uitgedeeld. Bevestig het hieronder." : "Win gevechten voor een level hoger. Elk level geeft een punt.")),
      el("div", { className: "puntlijst" }, STAT_IDS.map((id) => el("div", { className: `puntrij${erbij[id] ? " erbij" : ""}`, title: STATS[id].tekst },
        icoon(STATS[id].icoon, 2), el("span", { textContent: STATS[id].naam }), el("b", { textContent: n(id) }),
        thuis && vrijePunten(save) ? knop("+", () => { erbij[id] = (erbij[id] ?? 0) + 1; fout = ""; S.speel("munten", { vol: 0.25 }); teken(); }, { hoofd: over > 0, uit: over < 1 || n(id) >= MAX_PUNTEN, titel: `${STATS[id].naam}: een punt erbij. ${STATS[id].tekst}` }) : null))),
      menuknoppen(iets ? knop("Bevestig", bevestig, { hoofd: true, toets: "enter" }) : null, iets ? knop("Herstel", () => { erbij = {}; teken(); }) : null,
        !iets && thuis ? knop("Uitleg en opnieuw verdelen", () => ga("kamp", gebied, "training"), { toets: "t" }) : null, iets ? null : knop("Sluiten", () => L.sluit())));
  }
  teken();
}
