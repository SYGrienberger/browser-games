// Het smeedmoment: een kaart over de winkel. Drie klappen op het aambeeld (of drie steken bij de kleermaakster), en dan
// groot wat er beter werd. Vanaf de kaart kun je meteen nog een stap zetten. Een tik op de kaart slaat het hameren over.
//   smeedKaart({ scherm, stage, save, soort, plaatje, x, stap, teken, klaar })
//     stap() → gelukt?    teken(): de winkel erachter opnieuw    klaar(): geluid en stem van de verkoper
import { menukaart, menuknoppen, knop, smeedstuk, confetti } from "../../ui/onderdelen.js";
import { beterRegels } from "../../ui/stats/beter.js";
import { stilBeeld } from "../../ui/telop.js";
import { exemplaar, itemVan, zeldzaamVan, glansVan, isBijzonder, GLANST, GLOEIT } from "../../spel/inventaris.js";
import { prijsVoor } from "../../spel/smeden.js";
import { wait } from "../../kern/dom.js";
import * as S from "../../kern/geluid.js";

const SLAGEN = 3, TEMPO = 300;      // zoveel klappen, zoveel ms ertussen
const WERK = {
  smid: { kop: "OP HET AAMBEELD", icoon: "hamer", vonken: ["#fff", "#ffd84a", "#ff8a2a"], klap: (i) => S.speel("inslag", { vol: 0.45 + i * 0.12, toon: 1.35 + i * 0.12 }) },
  kleermaker: { kop: "ONDER DE NAALD", icoon: "schaar", vonken: ["#fff", "#e8b830", "#b8323a"], klap: (i) => S.speel("ritsel", { vol: 0.5, toon: 1.1 + i * 0.15 }) },
};

export function smeedKaart({ scherm, stage, save, soort, plaatje, x: { uid }, stap, teken, klaar }) {
  const W = WERK[soort], nu = () => exemplaar(save, uid), eerst = { ...nu() };   // steeds opnieuw opzoeken: de server kan je tas vervangen
  if (!stap()) return;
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
    const prijs = prijsVoor(x), kan = prijs != null && prijs <= save.goud;
    A.el.append(menuknoppen(
      prijs == null ? null : knop(`Naar Lv ${n + 2}`, () => { const was = { ...nu() }; if (stap()) toon(was); }, { hoofd: kan, uit: !kan, icoon: "munt", sub: `${prijs}`, titel: kan ? "Meteen nog een stap" : "Daar heb je het geld niet voor", toets: kan ? "enter" : null }),
      knop("Klaar", L.sluit, { hoofd: !kan, toets: kan ? "k" : "enter" })));
  }
  toon(eerst);
}
