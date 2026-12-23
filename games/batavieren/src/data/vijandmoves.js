// De moves en spreuken van je tegenstanders. In de eerste drie gebieden heeft alleen wie je er een leert (moves/leermeesters.js) er
// een; vanaf gebied 4 iedereen. Alleen tegen je: wie met
// je meevecht, heeft ze niet. Monsters hebben hun eigen vaardigheden. Je ziet hem vooraf bij "Kan" en "Spreuken" (ui/vergelijk.js), en
// in het gevecht kondigt hij hem aan, net als elke vaardigheid. Puur.
//
//   VERHAAL[gebied][n]   wat iemand in het verhaal kent. De move die je van hem
//                        leert, hoort erbij: hij moet hem laten zien (les: hij doet hem extra graag). Een uitdager heeft er een of twee, een baas twee of drie.
//   metSpreuk(G, T, p)   een vreemde (vrij spel, Overleven): soms een spreuk uit de school van dat gebied
//
// Net als bij jou moet hij dragen wat de move vraagt (scripts/check/vijandmoves.js).
import { LEERMEESTERS } from "./moves/leermeesters.js";
import { VAARDIGHEDEN } from "../spel/vaardigheden.js";
import { VOORWAARDEN } from "../spel/kenmerken.js";
import { WAPENS } from "../spel/regels.js";
import { toeval, hash } from "../spel/toeval.js";

export const VERHAAL = {
  woud: [[], [], [], ["berserkergang"]],
  noviomagus: [[], [], [], ["aardbeving"]],
  castellum: [[], ["bloedhaal"], [], ["stormram"]],
  venen: [["dwaallicht"], ["stormram"], ["gifkus"], ["wortelstrik", "kikkerbad"], []],
  dorp: [["schim"], ["huilebalk"], ["klok"], ["magneet", "klok"]],
  kust: [["vloed"], ["harpoen"], ["vloed"], ["bliksemschicht", "vloed"], []],
  hoogland: [["noordenwind"], ["wintergreep", "bronwater"], ["sneeuwstorm"], ["rotsblok", "sneeuwstorm"]],
  rijn: [["wolvenbeet"], ["runeketen"], ["schim", "grafkou"], []],
  colonia: [["gifkus", "zielendief"], ["jupiter"], ["jupiter", "magneet"], ["vlammentong", "slangenbeet"]],
  vetera: [["bloedhaal"], ["wolvenbeet", "tempelvloek"], ["runeketen"], ["gifkus", "tempelvloek"], ["tempelvloek", "jupiter", "magneet"]],
};
export const metMoves = (gebied, n, T) => { const moves = VERHAAL[gebied]?.[n]; return moves?.length && !T.monster ? { ...T, moves, les: LEERMEESTERS[gebied]?.[n] ?? null } : T; };

// Wat een tegenstander draagt, zoals VOORWAARDEN het wil weten.
const ZWAAR = ["malien", "schubben", "lorica", "brons", "galea", "manica", "ocreae"];
export function draagt(T) {
  const u = T.uitrusting ?? {}, aan = Object.fromEntries(["schild", "helm", "mantel", "sieraad", "afstand"].map((s) => [s, u[s]?.id ?? `geen-${s}`]));
  return { aan, zwaar: ["pantser", "helm", "armen", "benen"].filter((s) => ZWAAR.includes(u[s]?.id)).length, wapenCat: WAPENS[u.wapen?.id]?.cat ?? "vuist" };
}
export const pastBij = (T, id) => VOORWAARDEN[VAARDIGHEDEN[id].eis].als(draagt(T));

const VANAF = 4, KANS = 0.7;
// Alleen spreuken die los iets doen: geen die pas werkt als er al iets anders gebeurd is.
const SCHOOL = (gebied) => Object.keys(VAARDIGHEDEN).filter((id) => { const { school, recept: R } = VAARDIGHEDEN[id]; return school === gebied && R && R.treft !== "zelf" && !R.mits && !R.eerst?.some((e) => e.startsWith("offer")); });
export function metSpreuk(G, T, p) {
  if (G.nr < VANAF) return T;
  const r = toeval(hash(`spreuk${G.id}`) + p * 7919), kan = SCHOOL(G.id).filter((id) => pastBij(T, id));
  return kan.length && r() < KANS ? { ...T, moves: [kan[Math.floor(r() * kan.length)]] } : T;
}
