// Je tocht: waar je bent, hoe gewond je bent en wat je bij je hebt. Je leven blijft staan tussen de
// gevechten van het verhaal; genezen kan alleen in een kamp (met een bed) of met een drankje in een gevecht.
// Puur (geen beeld), want de server houdt hem bij (GROOTBOEK in grootboek.js).
//
//   save.tocht = {
//     gebied, plek    waar je bent: "kamp" of een id uit data/plaatsen.js
//     wond            hoeveel leven je mist (0 = helemaal heel; zo telt een nieuw pantser of level gewoon mee)
//     drank           hoeveel geneesdranken je bij je hebt
//     knapzak, buidel, maag   eten, andere dranken en runenstenen, en een volle maag (spel/proviand.js)
//     bed             { gebied: true }: in welke kampen je een bed hebt
//     nr              de hoeveelste reis dit is (bepaalt het toeval)
//     rust            zoveel reizen kom je zeker niemand tegen (na een hinderlaag of als je neerging; true in een oude save = 1)
//     val             een hinderlaag waar je nu in zit: { gebied, doel, nr, vast, vete } (vast: vluchten mislukte; vete: spel/vete.js)
//     weg, ontmoet    ontmoetingen onderweg: wie er op je antwoord wacht, en wat je eerder koos (spel/onderweg.js)
//   }
// De reis zelf, slapen en kopen zijn handelingen (spel/reizen.js). Elke worp volgt uit wat er al in het
// grootboek staat, dus het spel en de server komen altijd op hetzelfde uit.
import { toeval, hash } from "./toeval.js";
import { geefUit } from "./level.js";

export const MAX_DRANK = 5, BEGIN_DRANK = 1;
export const RUSTIG = 3;                             // zoveel reizen laat iedereen je met rust na een hinderlaag
export const DOOD = { soul: 1, goud: 0.25 };        // wat doodgaan kost: een Soulpoint, of (als je er geen hebt) zoveel van je geld

export const beginTocht = (voortgang = {}) => ({ gebied: (voortgang?.woud ?? 0) >= 4 ? "noviomagus" : "woud", plek: "kamp", wond: 0, drank: BEGIN_DRANK, bed: {}, nr: 0, rust: 0, val: null });
export const vulTocht = (save) => { save.tocht ??= beginTocht(save.voortgang); return save.tocht; };
export const inKamp = (save) => save.tocht.plek === "kamp" && !save.tocht.val;

// Bij welke gevechten blijft je leven staan (en kun je drinken en doodgaan)? Alles in het verhaal, behalve
// de proloog. Niet: een raid, een tweegevecht en de stropop.
export const blijvend = (gebied, n) => (n && typeof n === "object" ? ["missie", "makker", "overleven", "hinderlaag"].includes(n.modus) : n === "vrij" || !(gebied === "woud" && n === 0));

// (afgerond: oudere saves kunnen een wond met cijfers achter de komma hebben)
export const hpVan = (max, wond = 0) => Math.max(1, Math.min(max, max - Math.round(wond)));

// Het toeval van reis nr: soort is waar de worp voor is ("val", "vlucht", "weg" …).
export const worp = (save, soort) => toeval(hash(`${soort}:${save.tocht.nr}:${save.winst}:${save.verlies}:${save.tocht.gebied}`))();

// Je gaat neer: een Soulpoint kwijt (of een deel van je geld), en je wordt heel wakker in het kamp van dit
// gebied. Geeft { soul } of { goud }: wat het kostte.
export function sterf(save, nu = Date.now()) {
  const t = vulTocht(save);
  Object.assign(t, { plek: "kamp", wond: 0, maag: 0, val: null, weg: null, rust: RUSTIG });
  if (geefUit(save, DOOD.soul, nu)) return { soul: DOOD.soul };
  const goud = Math.floor((save.goud ?? 0) * DOOD.goud);
  save.goud -= goud;
  return { goud };
}

// Een gevecht is voorbij: je wonden en drankjes bij. uit: van uitkomstVan() (data/gevechten.js). Roep dit aan
// vóór verwerk(). Zet uit.wondVoor (hoe gewond je begon) en, als je neerging, uit.dood (wat het kostte).
export function naGevecht(save, gebied, n, uit, nu = Date.now()) {
  if (!blijvend(gebied, n)) return uit;
  const t = vulTocht(save);
  uit.wondVoor = t.wond;
  if (uit.drank != null) t.drank = Math.max(0, Math.min(t.drank, uit.drank));
  for (const [id, n] of Object.entries(uit.gepakt ?? {})) if (t.buidel?.[id] && (t.buidel[id] -= n) <= 0) delete t.buidel[id];
  t.maag = 0;
  if (!uit.gewonnen) uit.dood = sterf(save, nu);
  else t.wond = Math.max(0, uit.maxHp - uit.hp);
  return uit;
}
