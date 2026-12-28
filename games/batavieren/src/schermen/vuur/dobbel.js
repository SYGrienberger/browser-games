// Dobbelen in beeld (spel/kampspel.js): kies tegen wie en om hoeveel, en gooi door of stop. Elke worp is een handeling.
import { save } from "../../kern/opslag.js";
import { MAKKERS } from "../../data/makkers.js";
import { PLEKKEN, makkerOp } from "../../data/mening.js";
import { STIJL, DOEL, inzetten } from "../../spel/kampspel.js";
import { menukaart, menuknoppen, knop, uitlegregel, balk, keuzes } from "../../ui/onderdelen.js";
import { probeer } from "./probeer.js";
import * as S from "../../kern/geluid.js";

const beurtTekst = (naam, hij) => `${naam} gooit ${hij.map((w) => (w === "vals" ? "een steen van tafel (die telde niet)" : w)).join(", ")}${hij.at(-1) === 1 ? ": alles kwijt!" : ` en stopt met ${hij.reduce((n, w) => n + (+w || 0), 0)}.`}`;
export function dobbel(scherm, klaar) {
  const K = menukaart(scherm, "DOBBELEN"); let inzet = inzetten(save)[0];
  K.bijSluiten(klaar);
  function begin() {
    K.vul(uitlegregel(`Elke steen telt op, maar bij een 1 ben je alles van die beurt kwijt. Wie het eerst ${DOEL} heeft, krijgt de pot.`),
      keuzes(inzetten(save).map((n) => ({ id: n, tekst: `${n} sestertii`, dicht: save.goud < n })), inzet, (n) => { inzet = n; begin(); }),
      menuknoppen(...PLEKKEN.map((p, i) => { const id = makkerOp(save, p); return knop(`Tegen ${MAKKERS[id].naam}`, () => (probeer("dobbel", { doe: "begin", wie: id, inzet }) ? speel("Jij begint.") : begin()), { sub: STIJL[id].tekst, uit: save.goud < inzet, toets: String(i + 1) }); })));
  }
  function speel(tekst) {
    const D = save.band.dobbel, { naam } = MAKKERS[D.wie];
    K.vul(balk("Jij", D.jij / DOEL, `${D.jij}`), balk(naam, D.hij / DOEL, `${D.hij}`), uitlegregel(tekst), uitlegregel(D.beurt ? `Er ligt ${D.beurt} voor jou. Bij een 1 is dat weg.` : "Er ligt nog niets."),
      menuknoppen(knop("Gooien", () => doe("gooi", naam), { hoofd: true, icoon: "dobbel", toets: "enter" }), knop(`Stop en houd ${D.beurt}`, () => doe("stop", naam), { uit: !D.beurt, toets: "2" })));
  }
  function doe(wat, naam) {
    const r = probeer("dobbel", { doe: wat }); if (!r) return K.sluit();
    S.speel("klik", { vol: 0.6 });
    const t = [r.steen ? (r.steen === 1 ? "Een 1! Alles van deze beurt is weg." : `Je gooit ${r.steen}.`) : null, r.hij ? beurtTekst(naam, r.hij) : null].filter(Boolean).join(" ");
    if (!r.klaar) return speel(t);
    S.speel(r.klaar === "jij" ? "winst" : "verlies", { vol: 0.5 });
    K.vul(uitlegregel(t), uitlegregel(r.klaar === "jij" ? `Jij wint met ${r.stand.jij} tegen ${r.stand.hij}. +${r.inzet} sestertii.` : `${naam} wint met ${r.stand.hij} tegen ${r.stand.jij}. Je bent ${r.inzet} sestertii kwijt.`), menuknoppen(knop("Klaar", () => K.sluit(), { hoofd: true, toets: "enter" })));
  }
  save.band.dobbel ? speel("Jij bent aan de beurt.") : begin();
}
