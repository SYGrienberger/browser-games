// Het smeedmoment: een kaart over de winkel. Drie klappen op het aambeeld (of drie steken bij de kleermaakster), en dan
// groot wat er beter werd. Vanaf de kaart kun je meteen nog een stap zetten. Een tik op de kaart slaat het hameren over.
//   smeedKaart({ scherm, stage, save, soort, plaatje, x, stap, kies, teken, klaar })
//     stap() → gelukt?    kies(extra) → gelukt?    teken(): de winkel erachter opnieuw    klaar(): geluid en stem van de verkoper
import { menukaart, menuknoppen, knop, smeedstuk, confetti, uitlegregel } from "../../ui/onderdelen.js";
import { beterRegels } from "../../ui/stats/beter.js";
import { stilBeeld } from "../../ui/telop.js";
import { exemplaar, itemVan, zeldzaamVan, glansVan, isBijzonder, GLANST, GLOEIT } from "../../spel/inventaris.js";
import { betaling } from "../../spel/smeden.js";
import { openKeuze, inWoorden } from "../../spel/extras.js";
import { wait } from "../../kern/dom.js";
import * as S from "../../kern/geluid.js";

const SLAGEN = 3, TEMPO = 300;      // zoveel klappen, zoveel ms ertussen
const WERK = {
  smid: { kop: "OP HET AAMBEELD", icoon: "hamer", vonken: ["#fff", "#ffd84a", "#ff8a2a"], klap: (i) => S.speel("inslag", { vol: 0.45 + i * 0.12, toon: 1.35 + i * 0.12 }) },
  kleermaker: { kop: "ONDER DE NAALD", icoon: "schaar", vonken: ["#fff", "#e8b830", "#b8323a"], klap: (i) => S.speel("ritsel", { vol: 0.5, toon: 1.1 + i * 0.15 }) },
};

// Wat een stap kost, op de knop: "520", of "260 + 260 schroot".
export const betaalTekst = (B) => (B.schroot ? `${B.goud} + ${B.schroot} schroot` : `${B.goud}`);

export function smeedKaart({ scherm, stage, save, soort, plaatje, x: { uid }, stap, kies, teken, klaar }) {
  const W = WERK[soort], nu = () => exemplaar(save, uid), eerst = { ...nu() };   // steeds opnieuw opzoeken: de server kan je tas vervangen
  const keus = openKeuze(eerst);                        // er staat nog een keuze open: eerst die, nog geen stap
  if (!keus && !stap()) return;
  const L = menukaart(scherm, W.kop); let dicht = false, sla = null;
  L.bijSluiten(() => { dicht = true; });
  L.el.addEventListener("click", () => sla?.());

  // vorig: hoe het ding was, vóór de stap die net betaald is
  async function toon(vorig) {
    teken();
    const x = { ...nu() }, n = x.niveau, kleur = glansVan(x).glans ?? zeldzaamVan(x).kleur;
    const A = smeedstuk({ beeld: plaatje(vorig, { maat: "groot", snel: 0, yaw: 35 }), gereedschap: W.icoon, naam: itemVan(x).naam, kleur: zeldzaamVan(x).kleur });
    L.vul(A.el);
    if (!stilBeeld()) {
      let over = false; const tik = new Promise((ok) => { sla = () => { over = true; ok(); }; });
      await Promise.race([wait(200), tik]);
      for (let i = 0; i < SLAGEN && !over && !dicht; i++) { A.slag(W.vonken, i); W.klap(i); await Promise.race([wait(TEMPO), tik]); }
      sla = null;
    }
    klaar();
    if (dicht) return;
    const nieuw = isBijzonder({ zeldzaam: x.zeldzaam ?? itemVan(x).zeldzaam }) ? null : n === GLANST ? "Het glanst nu!" : n === GLOEIT ? "Het gloeit nu!" : null;
    A.af({ beeld: plaatje(x, { maat: "groot", snel: 1.6 }), kleur, van: `Lv ${n}`, naar: `Lv ${n + 1}`, regels: beterRegels(vorig, x), extra: nieuw ?? (n === GLOEIT ? "Beter dan dit wordt het niet." : null) });
    if (n === GLOEIT || nieuw) { S.speel("juich", { vol: 0.5 }); if (!stilBeeld()) confetti(stage, [kleur, "#fff", "#e8b830"], 40); }
    verder(A);
  }
  // onder het ding: eerst een extra kiezen als dat mag (spel/extras.js), en dan de volgende stap
  function verder(A) {
    const x = nu(), drie = openKeuze(x), voet = (...k) => { A.el.querySelector(".pauzeknoppen")?.remove(); const m = menuknoppen(...k); A.el.append(m); const bij = () => m.scrollIntoView({ block: "end" }); bij(); requestAnimationFrame(bij); };
    if (drie) return voet(uitlegregel("Kies een extra. Hij blijft voorgoed."), ...drie.map((id, i) => {
      const E = inWoorden(x, id);
      return knop(E.naam, () => { if (!kies(id)) return; S.speel("winst", { vol: 0.5 }); teken(); A.koos(`${E.naam}: ${E.tekst}`); verder(A); }, { icoon: E.icoon, sub: E.tekst, toets: `${i + 1}` });
    }));
    const n = x.niveau, B = betaling(save, x), kan = !!B && B.goud <= save.goud;
    voet(
      !B ? null : knop(`Naar Lv ${n + 2}`, () => { const was = { ...nu() }; if (stap()) toon(was); }, { hoofd: kan, uit: !kan, icoon: "munt", sub: betaalTekst(B), titel: kan ? "Meteen nog een stap" : "Daar heb je het geld niet voor", toets: kan ? "enter" : null }),
      knop("Klaar", L.sluit, { hoofd: !kan, toets: kan ? "k" : "enter" }));
  }
  if (!keus) { toon(eerst); return; }
  const A = smeedstuk({ beeld: plaatje(eerst, { maat: "groot", snel: 1.6 }), gereedschap: W.icoon, naam: `${itemVan(eerst).naam} Lv ${eerst.niveau + 1}`, kleur: zeldzaamVan(eerst).kleur });
  L.vul(A.el); verder(A);
}
