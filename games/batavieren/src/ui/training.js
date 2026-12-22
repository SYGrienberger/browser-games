// Het trainingspaneel in het kamp: je level en ervaring, je Soulpoints, en per stat een − en een +
// om je punten te verdelen (spel/level.js). Je past eerst een voorstel aan (niets is nog definitief)
// en bevestigt dat onderaan; dan is het één handeling (verdeel, spel/handelingen.js). Haal je ergens
// punten weg die er al stonden, dan is het een respec en staat de prijs op de knop.
//
//   const T = maakTraining(P, { save, extra, klaar })     P: een zijpaneel (ui/onderdelen.js)
//   T.teken()        opnieuw tekenen;  extra(): wat er onder de stats komt;  klaar(r): na bevestigen
import { el, vulMet } from "../kern/dom.js";
import { bijVertrek } from "../kern/schermen.js";
import { handel, Nee } from "../kern/handel.js";
import * as S from "../kern/geluid.js";
import { knop, chip, stapper, voortgangsbalk, uitlegregel } from "./onderdelen.js";
import { icoon } from "./pixel.js";
import { aanpassingTekst } from "../spel/kenmerken.js";
import { teZwaar } from "../spel/handelingen.js";
import { STATS, STAT_IDS, GROEPEN, MIJLPALEN, MAX_PUNTEN, SOUL_MAX, RESPEC, voortgang, totaalPunten, verdeeld, puntenIn, soulStand } from "../spel/level.js";

const getal = (x) => Math.round(x).toLocaleString("nl-NL");
const punten = (n) => `${n} ${n === 1 ? "punt" : "punten"}`;
const tekstVan = (lijst) => lijst.map(aanpassingTekst).join(" · ");
export const wachtTekst = (ms) => { const m = Math.max(1, Math.ceil(ms / 60_000)); return m >= 60 ? `${Math.floor(m / 60)} u ${m % 60} min` : `${m} min`; };

// De balk met je level en ervaring (ook na een gevecht).
export function levelBalk(save) {
  const { L, heb, van } = voortgang(save);
  return el("div", { className: "levelbalk", title: van ? `Nog ${getal(van - heb)} ervaring tot level ${L + 1}` : "Het hoogste level" },
    el("b", { textContent: `LEVEL ${L}` }),
    voortgangsbalk(van ? heb / van : 1),
    el("small", { textContent: van ? `${getal(heb)} / ${getal(van)}` : "maximaal" }));
}

export function maakTraining(P, { save, extra = () => [], klaar = () => {} }) {
  let plan = { ...save.punten }, fout = "";
  const soulchip = el("span", { className: "chip soul" });
  const zetSoul = () => {
    const { n, straks } = soulStand(save);
    soulchip.title = `Elke twee uur krijg je er een, tot ${SOUL_MAX}. Een respec (je punten opnieuw verdelen) kost er ${RESPEC}.`;
    vulMet(soulchip, icoon("ziel", 1), `${n}/${SOUL_MAX} Soulpoints${straks ? ` · +1 over ${wachtTekst(straks)}` : ""}`);
  };
  const klok = setInterval(zetSoul, 20_000); bijVertrek(() => clearInterval(klok));

  const in_ = (id) => plan[id] ?? 0;
  const vrij = () => totaalPunten(save) - verdeeld(plan);
  const anders = () => STAT_IDS.some((id) => in_(id) !== puntenIn(save, id));
  const isRespec = () => STAT_IDS.some((id) => in_(id) < puntenIn(save, id));
  const zet = (id, d) => { plan = { ...plan, [id]: in_(id) + d }; fout = ""; S.speel("munten", { vol: 0.25 }); teken(); };

  function kaart(id) {
    const K = STATS[id], n = in_(id), was = puntenIn(save, id), genoegSoul = soulStand(save).n >= RESPEC;
    const mp = MIJLPALEN.find((m) => m > n), gehaald = MIJLPALEN.filter((m) => m <= n);
    return el("div", { className: `skill stat${n !== was ? " anders" : ""}`, title: K.tekst },
      el("div", { className: "skop" }, icoon(K.icoon, 2), el("b", { textContent: K.naam }), el("span", { className: "slevel", textContent: `${n}` })),
      stapper(n, MAX_PUNTEN, (d) => zet(id, d), {
        min: { titel: n > was ? `${K.naam}: een punt terug` : `${K.naam}: een punt weg (respec, ${RESPEC} Soulpoints)`, uit: n <= was && !genoegSoul },
        plus: { titel: `${K.naam}: een punt erbij`, hoofd: vrij() > 0 && n < MAX_PUNTEN, uit: vrij() <= 0 } }),
      uitlegregel(n ? tekstVan(K.per(n)) : K.tekst),
      n < MAX_PUNTEN ? uitlegregel(`Per punt: ${tekstVan(K.per(1))}`, "perpunt") : null,
      gehaald.length ? uitlegregel(`★ Gehaald: ${gehaald.map((m) => tekstVan(K.mijlpalen[m])).join(" · ")}`, "skillmijlpaal alleenruim") : null,
      mp ? uitlegregel(`★ Bij ${mp}: ${tekstVan(K.mijlpalen[mp])}`, "skillmijlpaal straks") : null);
  }

  // onderaan, alleen als je iets hebt veranderd: wat het kost en de knop
  function voet() {
    if (!anders()) return fout ? el("p", { className: "itekst trainfout", textContent: fout }) : null;
    const respec = isRespec(), uit = respec ? teZwaar(save, plan).map(([, it]) => it.naam) : [];
    return el("div", { className: "trainvoet" },
      respec ? el("p", { className: "itekst", textContent: `Dit is een respec: je verdeelt je punten opnieuw.${uit.length ? ` Gaat uit, want te weinig punten: ${uit.join(", ")}.` : ""}` }) : null,
      fout ? el("p", { className: "itekst trainfout", textContent: fout }) : null,
      el("div", { className: "trainknoppen" },
        knop("Herstel", () => { plan = { ...save.punten }; fout = ""; teken(); }, { titel: "Terug naar hoe het was" }),
        knop("Bevestig", bevestig, { hoofd: true, icoon: respec ? "ziel" : null, sub: respec ? `${RESPEC} Soulpoints` : null, titel: "Zo verdelen", toets: "enter" })));
  }
  function bevestig() {
    let r;
    try { r = handel("verdeel", { punten: plan }); }
    catch (e) { if (!(e instanceof Nee)) throw e; fout = e.message; plan = { ...save.punten }; S.speel("blok", { vol: 0.5 }); return teken(); }
    plan = { ...save.punten }; fout = "";
    S.speel("juich", { vol: 0.4 });
    klaar(r); teken();
  }

  function teken() {
    const n = vrij();
    P.kop("TRAINING");
    zetSoul();
    P.vul(
      levelBalk(save),
      el("div", { className: "trainkop" }, chip(n ? `${punten(n)} te verdelen` : "Alle punten verdeeld", n ? "goud" : ""), soulchip),
      el("p", { className: "itekst skilluitleg", textContent: totaalPunten(save) ? "Elk level geeft een punt. Kies waar je beter in wordt; op 5, 10, 15, 20 en 25 krijg je iets extra's (★)." : "Win gevechten om een level hoger te komen. Elk level geeft een punt voor een van deze stats." }),
      ...Object.entries(GROEPEN).flatMap(([g, naam]) => [
        el("h3", { className: "skillgroep", textContent: naam.toUpperCase() }),
        el("div", { className: "skillgrid" }, ...STAT_IDS.filter((id) => STATS[id].groep === g).map(kaart))]),
      ...extra(), voet());
  }
  return { teken };
}
