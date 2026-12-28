// De speelstijl van een speler: een kleine opname van hoe hij vecht. De server kijkt mee als hij een gevecht
// naspeelt (noteer) en bewaart hem bij de speler. Een ghost (strijder.stijl) doet hem na (kiesStijl in ai.js).
//
//   stijl = { n, s: { situatie: { actie: [deed, kon] } }, z: { zone: [deed, kon] } }
//     n     zoveel beurten zagen we (oude tellen steeds minder mee: MAX)
//     s     per situatie (SITUATIES) hoe vaak hij iets deed, en hoe vaak hij het had kunnen doen. Die twee samen,
//           want een vaardigheid die net afkoelt, doe je niet, maar daarom vind je hem niet slecht.
//     z     waar hij mikt: "bloot" (waar het pantser eraf ligt), een zone, of "geen"
//
// Een nieuwe situatie = een regel in SITUATIES; de eerste die klopt, telt. Weinig beurten gezien? Dan kiest de
// gewone AI vaker (TWIJFEL), zodat een ghost van een nieuwe speler niet raar doet.
import { AANVALLEN, ZONES, heel } from "./regels.js";
import { VAARDIGHEDEN } from "./vaardigheden.js";
import { opties } from "./strijd/opties.js";
import { afstand, dichtste } from "./strijd/veld.js";

export const MAX = 200;             // zoveel beurten onthouden we: ongeveer je laatste vijftien gevechten
export const TWIJFEL = 4;           // na zoveel beurten in een situatie kiest de ghost de helft van de keren zelf
const SITUATIES = {
  ver: (ik, hij) => afstand(ik, hij) > ik.W.bereik,
  moe: (ik) => ik.sta < ik.maxSta * 0.3,
  open: (ik, hij) => !!hij.open,
  schild: (ik, hij) => !!hij.verdedigt,
  gewond: (ik) => ik.hp < ik.maxHp * 0.35,
  afmaken: (ik, hij) => hij.hp < hij.maxHp * 0.35,
  gewoon: () => true,
};
const situatieVan = (ik, hij) => Object.keys(SITUATIES).find((s) => SITUATIES[s](ik, hij));
const mikt = (type) => !!(AANVALLEN[type] || type === "schiet" || VAARDIGHEDEN[type]);
const blootVan = (hij) => Object.keys(ZONES).filter((z) => !hij.stukken.some((p) => !p.vast && heel(p) && p.dekt[z] >= 0.5));
// wat hij nu kan (helpen en dekken hangen aan je bondgenoten, niet aan je stijl)
const kan = (o) => Object.keys(o).filter((t) => o[t]?.mag && t !== "help" && t !== "dek" && !t.startsWith("buidel:"));
const tel = (vak, sleutel, deed) => { const x = (vak[sleutel] ??= [0, 0]); x[1]++; if (deed) x[0]++; };

export const leegStijl = () => ({ n: 0, s: {}, z: {} });

// Vlak voor een zet van een speler: ik doet a. Een zet die niet mag (dan verdedigt hij) zegt niets.
export function noteer(stijl, g, ik, a) {
  const hij = g.s[a.doel]?.team !== ik.team && g.s[a.doel]?.hp > 0 ? g.s[a.doel] : dichtste(g, ik);
  if (!hij || ik.verdoofd) return;
  const lijst = kan(opties(g, ik.id, hij.id)); if (!lijst.includes(a.type)) return;
  stijl.n++;
  const vak = (stijl.s[situatieVan(ik, hij)] ??= {});
  for (const t of lijst) tel(vak, t, t === a.type);
  if (!mikt(a.type)) return;
  const bloot = blootVan(hij), raakt = bloot.includes(a.zone);
  if (bloot.length) tel(stijl.z, "bloot", raakt);
  if (!raakt) for (const z of [...Object.keys(ZONES), "geen"]) tel(stijl.z, z, z === (ZONES[a.zone] ? a.zone : "geen"));
}

// Een nieuw gevecht erbij. Wordt het te veel, dan krimpt alles: wat je laatst deed, telt het zwaarst.
export function voegBij(oud, nieuw) {
  if (!nieuw?.n) return oud ?? leegStijl();
  const n = (oud?.n ?? 0) + nieuw.n, k = Math.min(1, Math.max(0, MAX - nieuw.n) / Math.max(1, oud?.n ?? 0)), rond = (x) => Math.round(x * 100) / 100;
  const som = (a = {}, b = {}) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])]
    .map((t) => [t, [0, 1].map((i) => rond((a[t]?.[i] ?? 0) * k + (b[t]?.[i] ?? 0)))]).filter(([, x]) => x[1] >= 0.1));
  const s = {};
  for (const sit of Object.keys(SITUATIES)) if (oud?.s?.[sit] || nieuw.s[sit]) s[sit] = som(oud?.s?.[sit], nieuw.s[sit]);
  return { n: Math.min(MAX, n), s, z: som(oud?.z, nieuw.z) };
}

const maat = (x) => (x?.[1] > 0 ? x[0] / x[1] : 0);
function pak(lijst, vak, R) {
  let r = R() * lijst.reduce((t, a) => t + maat(vak[a]), 0);
  for (const a of lijst) if (maat(vak[a]) > 0 && (r -= maat(vak[a])) <= 0) return a;
  return null;
}
// Wat deze speler hier zou doen: { type, zone? }, of null als de gewone AI maar moet kiezen.
export function kiesStijl(g, ik, hij, R) {
  const { s, z } = ik.stijl, vak = s[situatieVan(ik, hij)]; if (!vak) return null;
  const gezien = Object.values(vak).reduce((t, x) => t + x[0], 0);
  if (R() * (gezien + TWIJFEL) >= gezien) return null;
  const type = pak(kan(opties(g, ik.id, hij.id)), vak, R); if (!type) return null;
  if (!mikt(type)) return { type };
  const bloot = blootVan(hij);
  const zone = bloot.length && R() < maat(z.bloot) ? bloot[Math.floor(R() * bloot.length)] : pak([...Object.keys(ZONES), "geen"], z, R);
  return { type, ...(ZONES[zone] ? { zone } : {}) };
}

// Hoe iemand vecht, in een paar woorden (voor wie tegen zijn ghost gaat vechten). null: we weten nog te weinig.
const TREKKEN = [
  ["slaat graag hard", (p) => p("zwaar"), 0.3], ["slaat snel", (p) => p("snel"), 0.4], ["schopt je weg", (p) => p.schop, 0.4],
  ["verdedigt veel", (p) => p("verdedig"), 0.28], ["speelt voor het publiek", (p) => p("uitdagen"), 0.14], ["gebruikt vaak vaardigheden", (p) => p.vaard, 0.22],
  ["schiet graag van ver", (p) => p.schiet, 0.4], ["houdt afstand", (p) => p("terug") + p("renterug"), 0.12],
];
export function stijlTekst(stijl) {
  if (!stijl || stijl.n < 15) return null;
  const deed = {}; let som = 0, vaard = 0, schop = [0, 5], schiet = [0, 5];         // schoppen en schieten kan niet altijd: hoe vaak als het kon
  for (const [sit, vak] of Object.entries(stijl.s)) for (const [t, [d, kon]] of Object.entries(vak)) {
    if (t === "schop") schop = [schop[0] + d, schop[1] + kon];
    if (t === "schiet") schiet = [schiet[0] + d, schiet[1] + kon];
    if (sit === "ver" && !["terug", "renterug"].includes(t)) continue;      // aanlopen doet iedereen
    deed[t] = (deed[t] ?? 0) + d; som += d; if (VAARDIGHEDEN[t]) vaard += d;
  }
  const p = (t) => (deed[t] ?? 0) / Math.max(1, som); p.vaard = vaard / Math.max(1, som); p.schop = maat(schop); p.schiet = maat(schiet);
  const sterk = TREKKEN.map(([tekst, f, grens]) => [tekst, f(p) / grens]).filter(([, x]) => x >= 1).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([t]) => t);
  if (maat(stijl.z.hoofd) > 0.4) sterk.push("mikt op het hoofd"); else if (maat(stijl.z.benen) > 0.35) sterk.push("mikt op de benen");
  return sterk.length ? sterk.join(", ") : "wisselt veel af";
}
