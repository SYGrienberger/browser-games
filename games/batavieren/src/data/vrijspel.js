// Vrij spel: in elk gebied kun je eindeloos doorvechten tegen willekeurige tegenstanders, om
// sterker te worden en geld te verdienen. Ze zijn ongeveer zo sterk als de baas van het vorige
// gebied (gebied.vrij.niveau) en worden met elke vrije overwinning een beetje sterker (tot +40%).
//
// Per gebied (vrij in data/gebied/<id>.regels.js): niveau, beloning, namen { voor, achter }, wapens en
// spullen { pantser, helm, schild }: waar hij uit kiest (een model, of { id, stof }; null = niks).
// Soms (AFSTAND_KANS) heeft hij er een afstandswapen van dat gebied bij, met de helft van de schoten.
//
// save.vrij[gebied] = { w: overwinningen, p: gespeelde gevechten }. De tegenstander hangt alleen
// af van het gebied en p: zo zie je op de kaart dezelfde tegenstander als waar je tegen vecht.
import { stijlUit } from "./stijlen.js";
import { VERF } from "../spel/winkel.js";
import { AFSTAND } from "./items/afstand.js";
import { toeval, hash } from "../spel/toeval.js";
import { metSpreuk } from "./vijandmoves.js";
import { HAIRCOLORS } from "../spel/kleuren.js";

const KIES = {
  haar: ["kaal", "kort", "stekels", "krullen", "lang", "staart", "vlecht", "vlechten", "knot", "hanenkam", "romeins", "warrig", "wildebos", "opgeschoren", "krijgersvlecht", "topknot", "halflos", "manen", "dreads", "kalend"],
  baard: ["geen", "stoppel", "snor", "kort", "lang", "vlecht", "sik", "hangsnor", "bakkebaarden", "tweevlecht", "ruig"],
  boven: ["bloot", "tuniek", "mouwloos", "lang"],
  onder: ["lendendoek", "ruit", "broek", "korte", "rok"],
  schoenen: ["sandalen", "windsels", "laarzen", "blootsvoets"],
  mantel: [null, null, null, "mantel", "vel"],
  sieraad: [null, null, "armbanden", "torques", "beide"],
  // zonder eigen spullen (de nepclans: data/nepclans.js)
  helm: [null, null, "kap", "brons", "galea", "wolf"], pantser: [null, null, "leer", "malien", "lorica"], schild: [null, "rond", "rond", "scutum"],
};
const stof = (x) => (typeof x === "string" ? { id: x } : { ...x });
const BLOK = { scutum: 0.3, rond: 0.45, geen: 0.75 };
export const MAX_GROEI = 0.4;

export const vrijStand = (save, id) => (save.vrij[id] ??= { w: 0, p: 0 });
export const vrijGroei = (w) => 1 + Math.min(w * 0.02, MAX_GROEI);

const AFSTAND_KANS = 0.35;
// De volgende vrije tegenstander in gebied G.
export const vrijTegen = (save, G) => { const { w, p } = vrijStand(save, G.id); return metSpreuk(G, maakTegen(G, w, p), p); };

// Een willekeurige tegenstander uit gebied G: w maakt hem sterker (vrijGroei), p kiest wie het is
// (zelfde p = zelfde tegenstander). Ook gebruikt door de spelmodi (data/modi/).
export function maakTegen(G, w, p, titel = `Vrij spel · ronde ${p + 1}`) {
  const r = toeval(hash(G.id) + p * 7919);
  const pak = (lijst) => lijst[Math.floor(r() * lijst.length)];
  const lijst = (slot) => G.vrij.spullen?.[slot] ?? KIES[slot];
  const N = G.vrij.namen, k = vrijGroei(w) * (0.94 + r() * 0.12), st = G.vrij.niveau;
  const extra = Math.floor((vrijGroei(w) - 1) * 5);          // tot +2 kracht en behendigheid
  const stuk = (slot, kleur) => { const x = pak(lijst(slot)); return x ? { ...stof(x), ...(kleur ? { kleur: pak(VERF) } : {}) } : undefined; };
  const keus = pak(lijst("schild")), schild = keus && stof(keus);
  const uitrusting = {
    boven: { id: pak(KIES.boven), kleur: pak(VERF), trim: pak(VERF) }, onder: stuk("onder", true), schoenen: stuk("schoenen"),
    pantser: stuk("pantser"), helm: stuk("helm"), mantel: stuk("mantel", true), sieraad: stuk("sieraad"), wapen: stof(pak(G.vrij.wapens)),
    ...(schild ? { schild: { ...schild, patroon: pak(["effen", "half", "kruis", "ring", "zon"]), kleur: pak(VERF), kleur2: pak(VERF) } } : {}),
  };
  for (const s of Object.keys(uitrusting)) if (!uitrusting[s]) delete uitrusting[s];
  // het gezicht heeft een eigen dobbelsteen: zo blijft de rest van de tegenstander gelijk (lijsten: spel/gezicht.js)
  const g = toeval(hash(`gezicht${G.id}`) + p * 7919), tot = (n) => Math.floor(g() * n);
  const gezicht = { gezicht: tot(6), neus: tot(6), blik: tot(5), ogen: tot(6), benen: tot(3), ...(g() < 0.35 ? { teken: ["oog", "wang", "ooglap", "sproeten", "oorring", "strepen"][tot(6)] } : {}), ...(g() < 0.3 ? { lijf: ["borsthaar", "slang", "littekens"][tot(3)] } : {}) };
  // ook een eigen dobbelsteen: wat hij draagt om te schieten
  const A = AFSTAND.filter((x) => x.wapen && x.waar.includes(G.id)), a = toeval(hash(`afstand${G.id}`) + p * 7919);
  if (A.length && a() < AFSTAND_KANS) { const x = A[Math.floor(a() * A.length)]; uitrusting.afstand = { ...x.look, munitie: Math.ceil(x.wapen.munitie / 2) }; }
  // en een voor de snit: alles wat hij draagt, komt uit dit gebied (data/stijlen.js)
  const sn = toeval(hash(`stijl${G.id}`) + p * 7919);
  for (const [slot, l] of Object.entries(uitrusting)) { const stijl = stijlUit(slot, l, G.id, sn()); if (stijl) l.stijl = stijl; }
  return {
    streek: G.id, naam: `${pak(N.voor)} ${pak(N.achter)}`, titel, vrij: true,
    ch: { huid: Math.floor(r() * 10), lengte: Math.floor(r() * 3), buik: Math.floor(r() * 3), schouders: Math.floor(r() * 3), ...gezicht },
    haar: { id: pak(KIES.haar), kleur: pak(HAIRCOLORS) }, baard: { id: pak(KIES.baard) },
    uitrusting,
    stats: { hp: Math.round(st.hp * k), sta: Math.round(st.sta * k), kracht: st.kracht + extra, beh: st.beh + extra, pantser: st.pantser, charisma: st.charisma, blok: BLOK[schild?.id ?? "geen"] },
    beloning: Math.round(G.vrij.beloning * vrijGroei(w)),
  };
}
