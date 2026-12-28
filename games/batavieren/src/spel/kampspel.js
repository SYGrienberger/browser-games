// Spelletjes in het kamp, met je makkers. Alles volgt uit de save (geen los toeval), dus opnieuw laden helpt niet, en de
// server komt op hetzelfde uit. Handelingen (spel/handelingen.js):
//   arm     { wie, zetten: ["duw" | "houd" | "draai", …] }   een heel potje armpje drukken: jouw zetten op rij
//   dobbel  { doe: "begin", wie, inzet } · { doe: "gooi" } · { doe: "stop" }
//
// Armpje drukken: vóór elke zet verraadt hij wat hij gaat doen (TEKENS, bij elke makker anders). Wie ze leert lezen, wint.
//   duw wint van draai, draai wint van houd, houd wint van duw. Wie DREMPEL voor staat, wint; gelijk blijft gelijk.
//   Eén potje per makker per reis. Winnen telt één keer per gebied voor jullie band, en per makker hoogstens ARM_TELT keer (data/mening.js).
// Dobbelen: gooi zo vaak je durft. Elke steen telt op, maar bij een 1 ben je alles van deze beurt kwijt. Wie het eerst op DOEL
//   staat, krijgt de inzet. Iedere makker speelt op zijn eigen manier (STIJL). Eén potje per reis.
import { Nee } from "./nee.js";
import { hash, toeval } from "./toeval.js";
import { inHetKamp, plekOf } from "./makkers.js";
import { REGELS } from "../data/gevechten.js";
import { armTelt } from "../data/mening.js";

const nee = (tekst) => { throw new Nee(tekst); };

// ---- armpje drukken
export const ZETTEN = { duw: "Duwen", houd: "Houden", draai: "Draaien" };
export const WINT = { duw: "draai", draai: "houd", houd: "duw" };        // de sleutel wint van de waarde
export const DREMPEL = 3, RONDES = 9;
export const TEKENS = {
  titus: { duw: "Titus houdt ineens zijn mond.", houd: "Titus bijt op zijn lip.", draai: "Titus kijkt naar het brood." },
  felix: { duw: "Felix doet zijn ogen dicht.", houd: "Felix kijkt of er iemand kijkt.", draai: "Felix zegt vast sorry." },
  decimus: { duw: "Decimus ademt uit.", houd: "Decimus doet helemaal niets.", draai: "Decimus trekt één wenkbrauw op." },
  gerulf: { duw: "Gerulf lacht zijn tanden bloot.", houd: "Gerulf fluit een liedje.", draai: "Gerulf wijst achter je. Er is daar niets." },
  tammo: { duw: "Tammo stampt met zijn voet.", houd: "Tammo praat over de geit.", draai: "Tammo telt hardop tot twee." },
  ebbo: { duw: "Ebbo knippert.", houd: "Ebbo knippert niet.", draai: "Ebbo knippert twee keer." },
};
const armSleutel = (save, wie) => `${save.tocht.gebied}:${wie}`;
// wat hij dit potje achter elkaar doet
export function armPlan(save, wie) {
  const R = toeval(hash(`arm:${armSleutel(save, wie)}:${save.band.arm[armSleutel(save, wie)]?.n ?? 0}:${save.winst}`)), Z = Object.keys(ZETTEN);
  return Array.from({ length: RONDES }, () => Z[Math.floor(R() * Z.length)]);
}
// de stand na jouw zetten: 1 = jij kreeg een duw vooruit, -1 = hij. klaar: null zolang het loopt
export function armStand(plan, zetten) {
  let stand = 0, n = 0;
  for (const z of zetten.slice(0, RONDES)) { stand += WINT[z] === plan[n] ? 1 : WINT[plan[n]] === z ? -1 : 0; n++; if (Math.abs(stand) >= DREMPEL) break; }
  return { stand, n, klaar: Math.abs(stand) >= DREMPEL || n >= RONDES ? (stand > 0 ? "jij" : "hij") : null };
}

// heeft hij er zin in? Na een potje is zijn arm moe tot je weer op pad bent geweest
export const magArm = (save, wie) => save.band.arm[armSleutel(save, wie)]?.reis !== save.tocht.nr;

// ---- dobbelen
export const DOEL = 20;
// stopt: vanaf zoveel in één beurt laat hij het erbij
export const STIJL = {
  titus: { stopt: 9, tekst: "Gooit te lang door." }, felix: { stopt: 4, tekst: "Stopt zodra er iets ligt." },
  decimus: { stopt: 7, tekst: "Telt mee. Haast zich niet." }, gerulf: { stopt: 7, vals: true, tekst: "Speelt vals." },
  tammo: { stopt: 12, tekst: "Nog één keer. Echt." }, ebbo: { stopt: 5, tekst: "Zegt niets." },
};
export const inzetten = (save) => { const nr = REGELS[save.tocht.gebied].nr; return [10 * nr, 40 * nr]; };
const steen = (save) => { const D = save.band.dobbel; return 1 + Math.floor(toeval(hash(`dobbel:${save.tocht.nr}:${save.winst}:${save.tocht.gebied}:${D.wie}:${D.n++}`))() * 6); };
// zijn hele beurt: [stenen]
function zijnBeurt(save) {
  const D = save.band.dobbel, S = STIJL[D.wie], worpen = []; let som = 0;
  while (som < S.stopt && D.hij + som < DOEL) {
    let w = steen(save);
    if (w === 1 && S.vals && !D.vals) { D.vals = true; worpen.push("vals"); continue; }
    worpen.push(w); if (w === 1) { som = 0; break; } som += w;
  }
  D.hij += som; return worpen;
}
function klaar(save, jij) { const D = save.band.dobbel; if (jij) save.goud += D.inzet * 2; save.band.dobbel = null; return { klaar: jij ? "jij" : "hij", inzet: D.inzet, stand: { jij: D.jij, hij: D.hij } }; }
export const magDobbelen = (save) => !save.band.dobbel && save.band.gegooid !== save.tocht.nr;

export const KAMPSPEL = {
  arm(save, { wie, zetten }) {
    inHetKamp(save); plekOf(save, wie);
    if (!Array.isArray(zetten) || zetten.length > RONDES || zetten.some((z) => !Object.hasOwn(ZETTEN, z))) nee("Zo druk je geen armpje.");
    if (!magArm(save, wie)) nee("Zijn arm is moe. Ga eerst op pad.");
    const { stand, klaar: wint } = armStand(armPlan(save, wie), zetten);
    if (!wint) nee("Het potje is nog niet klaar.");
    const P = (save.band.arm[armSleutel(save, wie)] ??= { n: 0, won: false }), had = armTelt(save, wie);
    P.n++; P.reis = save.tocht.nr; if (wint === "jij") P.won = true;
    return { gewonnen: wint === "jij", stand, band: armTelt(save, wie) > had };
  },
  dobbel(save, { doe, wie, inzet }) {
    inHetKamp(save);
    const B = save.band;
    if (doe === "begin") {
      plekOf(save, wie);
      if (B.dobbel) nee("Er ligt nog een potje.");
      if (!magDobbelen(save)) nee("Eén potje is genoeg voor vandaag. Ga eerst op pad.");
      if (!inzetten(save).includes(inzet)) nee("Zo'n inzet kennen ze hier niet.");
      if (save.goud < inzet) nee("Zoveel heb je niet.");
      save.goud -= inzet; B.gegooid = save.tocht.nr;
      B.dobbel = { wie, inzet, jij: 0, hij: 0, beurt: 0, n: 0 };
      return {};
    }
    const D = B.dobbel ?? nee("Er ligt geen potje.");
    if (doe === "gooi") {
      const w = steen(save);
      if (w !== 1) { D.beurt += w; return D.jij + D.beurt >= DOEL ? { steen: w, ...(D.jij += D.beurt, klaar(save, true)) } : { steen: w }; }
      D.beurt = 0;
    } else if (doe === "stop") { if (!D.beurt) nee("Je hebt nog niets gegooid."); D.jij += D.beurt; D.beurt = 0; } else nee("Dat kan niet met een dobbelsteen.");
    const hij = zijnBeurt(save);
    return { ...(doe === "gooi" ? { steen: 1 } : {}), hij, ...(D.hij >= DOEL ? klaar(save, false) : {}) };
  },
};
