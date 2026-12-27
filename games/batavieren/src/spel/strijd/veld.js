// Het gevecht zelf: opzetten, wie er staat en waar, wie tegen wie, en het publiek.
import { BAAN } from "../regels.js";
import { VAARDIGHEDEN } from "../vaardigheden.js";
import { nieuwSeed, toeval, afgeleid } from "../toeval.js";
import { SAMEN, BEZIELING, clamp } from "./getallen.js";
import { maakTerrein } from "./terrein.js";

// ---- een gevecht beginnen
// opzet: { strijders: [maakStrijder …], baan?, seed?, terrein? (een id: terrein.js) }. De opzet wordt bewaard (g.opzet) om het
// gevecht later na te spelen; de strijders in het gevecht zijn kopieën.
export function maakGevecht({ strijders, baan = BAAN, seed = nieuwSeed(), terrein = null }) {
  const opzet = structuredClone({ strijders, baan, seed, ...(terrein ? { terrein } : {}) });
  const lijst = structuredClone(strijders), s = {};
  for (const x of lijst) { if (s[x.id]) throw new Error(`dubbel id in gevecht: ${x.id}`); s[x.id] = x; }
  if (lijst.some((x) => x.brein === "pop")) for (const x of lijst) x.bezieling = volVan(x);    // op de stropop probeer je je moves meteen
  const volgorde = rits(lijst);
  return {
    s, volgorde, baan, seed, opzet,
    log: [],                    // alle acties, in volgorde: [{ wie, type, doel? }]
    publiek: 0, beurt: volgorde[0], ronde: 1, klaar: null,
    rnd: toeval(seed),          // de worpen van het gevecht
    rndAi: afgeleid(seed, 1),   // de keuzes van computerstrijders (ai.js), apart van de worpen
    ...(terrein ? maakTerrein(terrein, baan, seed) : {}),
  };
}
// Beurtvolgorde: de teams om en om (a1, b1, a2, b2 …); een groter team gaat aan het eind verder.
function rits(lijst) {
  const teams = [...new Set(lijst.map((x) => x.team))].map((t) => lijst.filter((x) => x.team === t));
  const uit = [];
  for (let i = 0; uit.length < lijst.length; i++) for (const t of teams) if (t[i]) uit.push(t[i].id);
  return uit;
}

// ---- wie, waar, wie tegen wie
export const strijders = (g) => Object.values(g.s);
export const overeind = (x) => x.hp > 0;
export const vijanden = (g, ik) => strijders(g).filter((x) => x.team !== ik.team && overeind(x));
export const bondgenoten = (g, ik) => strijders(g).filter((x) => x.team === ik.team && x !== ik && overeind(x));
// Bezieling (getallen.js): alleen wie een move bij zich heeft, heeft een balk.
export const heeftMoves = (ik) => (ik.vaardigheden ?? []).some((v) => VAARDIGHEDEN[v]?.set);
export const volVan = (ik) => Math.max(2, BEZIELING.vol + (ik.aanp?.bezieling?.balk ?? 0));      // hoe lang zijn balk is (korter met spreukkunst)
export const isBezield = (ik) => (ik.bezieling ?? 0) >= volVan(ik);
export const bezield = (ik, n) => { ik.bezieling = Math.min(volVan(ik), (ik.bezieling ?? 0) + n); };
export const aanZet = (g) => g.s[g.beurt];
// Team a loopt naar rechts, team b naar links.
export const richting = (ik) => (ik.team === "a" ? 1 : -1);
// Afstand in vakken tussen twee strijders (de vakken die ze innemen: x … x+grootte-1). 1 = ernaast.
export function afstand(ik, hij) {
  const a1 = ik.x, a2 = ik.x + (ik.grootte ?? 1) - 1, b1 = hij.x, b2 = hij.x + (hij.grootte ?? 1) - 1;
  return Math.max(b1 - a2, a1 - b2);
}
// De dichtstbijzijnde vijand (bij gelijke afstand: de zwakste).
export function dichtste(g, ik) {
  return vijanden(g, ik).sort((p, q) => afstand(ik, p) - afstand(ik, q) || p.hp - q.hp)[0] ?? null;
}
// Het doel van een actie: de genoemde vijand als die nog overeind staat, anders de dichtstbijzijnde.
export function doelVan(g, ik, doel) {
  const d = g.s[doel];
  return d && d.team !== ik.team && overeind(d) ? d : dichtste(g, ik);
}
// Bondgenoten die je nu kunt helpen (ze liggen neer) of dekken; doel: wie je het liefst wilt.
export const dichtbij = (ik, x) => x !== ik && x.team === ik.team && Math.abs(x.x - ik.x) <= SAMEN.bereik;
const liefst = (lijst, doel) => lijst.find((x) => x.id === doel) ?? lijst[0] ?? null;
export const teHelpen = (g, ik, doel) => liefst(strijders(g).filter((x) => dichtbij(ik, x) && !overeind(x) && !x.geholpen), doel);
export const teDekken = (g, ik, doel) => liefst(strijders(g).filter((x) => dichtbij(ik, x) && overeind(x)).sort((p, q) => p.hp / p.maxHp - q.hp / q.maxHp), doel);
// Raakte een bondgenoot van ik deze vijand net (sinds die bondgenoot voor het laatst aan de beurt was)?
export const samenspel = (g, ik, hij) => !!ik.ploeg && !!hij?.geraakt && hij.geraakt !== ik.id && g.s[hij.geraakt]?.team === ik.team;
// Hoeveel vakken ruimte je achter je hebt (tot de muur).
export const ruimteAchter = (g, ik) => (richting(ik) > 0 ? ik.x : g.baan - (ik.grootte ?? 1) - ik.x);
// Hoeveel vakken je naar voren kunt (tot je naast de dichtstbijzijnde vijand staat).
export const ruimteVoor = (g, ik) => { const d = dichtste(g, ik); return d ? afstand(ik, d) - 1 : 0; };
// gunst van het publiek voor een strijder, van -1 tot 1
export const gunst = (g, ik) => (ik.team === "a" ? g.publiek : -g.publiek) / 100;
export const teken = (ik) => (ik.team === "a" ? 1 : -1);

export function schuifPubliek(g, ik, n, ev, tekst) {
  const voor = g.publiek;
  g.publiek = clamp(g.publiek + Math.round(teken(ik) * n * (g.terrein?.publiek ?? 1)), -100, 100);
  if (g.publiek !== voor) ev.push({ type: "publiek", publiek: g.publiek, delta: g.publiek - voor, tekst, ...(n < 0 ? { saai: true } : {}) });
}
