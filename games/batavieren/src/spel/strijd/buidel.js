// Een drank of runensteen uit je buidel (data/buidel.js), in een gevecht op je tocht. De actie heet "buidel:<id>"; hij kost je
// beurt, is daarna op, en net als na een gewone geneesdrank moet je DRANK.afkoel beurten wachten op de volgende.
//   strijder.buidel  { id: aantal }
//   strijder.gepakt  { id: aantal } wat er in dit gevecht op ging
//   strijder.brouw   wat er nog in je lijf zit: { kracht, verdediging, energie, regen: { n, hp } }
//   strijder.extra   zoveel van je maxHp is geleend (volle maag, Reuzenhart): dat gaat na het gevecht weer weg
import { BUIDEL, STEENKRACHT, REGENBEURTEN } from "../../data/buidel.js";
import { VAARDIGHEDEN, bereikVan } from "../vaardigheden.js";
import { DRANK } from "./getallen.js";
import { motorVoor } from "./motor.js";
import { kenmerkenVan } from "../kenmerken.js";

const VOOR = "buidel:";
export const uitBuidel = (type) => (typeof type === "string" && type.startsWith(VOOR) ? type.slice(VOOR.length) : null);
export const meerLeven = (ik, n) => { ik.maxHp += n; ik.hp += n; ik.extra = (ik.extra ?? 0) + n; };

// Helpt deze drank nu? Van dezelfde soort telt alleen de sterkste.
const NUT = {
  heel: (ik) => ik.hp < ik.maxHp,
  kracht: (ik, k) => k > (ik.brouw?.kracht ?? 0), verdediging: (ik, k) => k > (ik.brouw?.verdediging ?? 0),
  energie: (ik, k) => k > (ik.brouw?.energie ?? 0) || ik.sta < ik.maxSta,
  leven: (ik, k) => k > (ik.brouw?.leven ?? 0),
  regen: (ik) => !ik.brouw?.regen,
};
// Wat hij doet. Geeft hoeveel leven en uithouding erbij kwam.
const BROUW = {
  heel(ik, k) { const hp = Math.min(ik.maxHp - ik.hp, Math.round(ik.maxHp * k)); ik.hp += hp; return { hp }; },
  kracht(ik, k) { ik.brouw.kracht = k; },
  verdediging(ik, k) { ik.brouw.verdediging = k; },
  energie(ik, k) { const sta = ik.maxSta - ik.sta; ik.sta = ik.maxSta; ik.brouw.energie = Math.max(k, ik.brouw.energie ?? 0); return { sta }; },
  leven(ik, k) { const eigen = ik.maxHp - (ik.extra ?? 0), hp = Math.round(eigen * (k - (ik.brouw.leven ?? 0))); ik.brouw.leven = k; meerLeven(ik, hp); return { hp }; },
  regen(ik, k) { ik.brouw.regen = { n: REGENBEURTEN, hp: Math.max(1, Math.round(ik.maxHp * k)) }; },
};

// Per ding in je buidel een optie (strijd/opties.js).
export function buidelOpties(g, ik, hij, d) {
  const uit = {}, over = ik.afkoel?.drink ?? 0;
  for (const [id, heeft] of Object.entries(ik.buidel ?? {})) {
    const X = BUIDEL[id]; if (!X || heeft <= 0) continue;
    let waarom = over ? `Nog ${over} ${over === 1 ? "beurt" : "beurten"}` : null;
    if (!waarom && X.steen) { const V = VAARDIGHEDEN[X.steen], br = bereikVan(V, ik); if (br !== null && (!hij || d > br)) waarom = "Te ver weg"; }
    if (!waarom && X.soort && !NUT[X.soort](ik, X.kracht)) waarom = X.soort === "heel" ? "Je bent nog heel" : "Dat werkt al";
    uit[VOOR + id] = { mag: !waarom, waarom, buidel: id, heeft };
  }
  return uit;
}
export function pakUitBuidel(g, ik, hij, ev, id) {
  const X = BUIDEL[id];
  if (--ik.buidel[id] <= 0) delete ik.buidel[id];
  (ik.afkoel ??= {}).drink = DRANK.afkoel; (ik.gepakt ??= {})[id] = (ik.gepakt[id] ?? 0) + 1;
  if (X.steen) {
    const V = VAARDIGHEDEN[X.steen];
    ev.push({ type: "steen", wie: ik.id, id: X.steen }, { type: "vaardigheid", wie: ik.id, id: X.steen, naam: V.naam, ...(hij ? { doel: hij.id } : {}) });
    V.doe(motorVoor(g, ik, hij, ev, V.anim, kenmerkenVan(X.steen), X.steen, STEENKRACHT));
    return;
  }
  ik.brouw ??= {};
  ev.push({ type: "drink", wie: ik.id, hp: 0, wat: id, ...BROUW[X.soort](ik, X.kracht) });
}
// Aan het begin van je beurt (spel/strijd.js: doe): wat er nog in je lijf zit, werkt door.
export function brouwWerkt(ik, ev) {
  const B = ik.brouw; if (!B) return;
  if (B.energie) ik.sta = Math.min(ik.maxSta, ik.sta + B.energie);
  if (!B.regen) return;
  const hp = Math.min(ik.maxHp - ik.hp, B.regen.hp); ik.hp += hp;
  if (hp) ev.push({ type: "herstel", wie: ik.id, hp, sta: 0, brouw: true });
  if (--B.regen.n <= 0) delete B.regen;
}
