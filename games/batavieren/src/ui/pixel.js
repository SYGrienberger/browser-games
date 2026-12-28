// Pixel-iconen voor het hele spel: elk icoon is een lijstje regels met één letter per pixel
// (een punt is doorzichtig). Een nieuw icoon toevoegen = hieronder een regel bij ICON zetten;
// daarna werkt icoon("naam") overal (knoppen, rail, geld, HUD). Die van missies en raids: pixel/missies.js.
//   px("munt", 2)     → HTML-tekst <img> (voor innerHTML, zoals de gevechts-HUD)
//   icoon("munt", 2)  → een <img>-element
// k is de schaal: 1 = één schermpixel per icoonpixel. In knoppen schaalt CSS ze mee (.px).

import { MISSIE_ICON } from "./pixel/missies.js";
import { TERREIN_ICON } from "./pixel/terrein.js";
import { AANDENKEN_ICON } from "./pixel/aandenkens.js";
import { MOVE_ICON } from "./pixel/moves.js";
import { ETEN_ICON } from "./pixel/eten.js";

export const PAL = {
  K: "#2b1b17", R: "#d8343c", r: "#8a1e24", W: "#fff", w: "#f3e6cc", E: "#4a2e28", e: "#2f1e1a", Y: "#f2c84a", S: "#e9b48a", s: "#b8805a", G: "#e8b830", N: "#5fbf5a",
  M: "#c9cfd8", m: "#8a92a0", B: "#9a6a3a", b: "#6a4426", C: "#4f9f56", c: "#2f6f36", O: "#b07a1c", P: "#e4dcc6", V: "#7fd0e8", v: "#3f86b0",
  o: "#ff8a2a", p: "#8a4ad8", q: "#c8a0f0",
};

export const ICON = {
  // ---- gevecht
  hart: [".KK...KK.", "KRRK.KRRK", "KRWRKRRRK", "KRRRRRRRK", "KrRRRRRrK", ".KrRRRrK.", "..KrRrK..", "...KrK...", "....K...."],
  bliksem: ["....KKK", "...KYYK", "..KYYK.", ".KYYKKK", "KYYYYYK", "KKKYYK.", "..KYK..", ".KYK...", ".KK...."],
  voet: ["..KKK....", "..KSK....", "..KSK....", "..KSK....", "..KSSK...", ".KSSSSKK.", "KSSSSSSSK", "KsssssssK", ".KKKKKKK."],
  vuist: [".KKKKKKK.", "KSKSKSKSK", "KSKSKSKSK", "KSSSSSSSK", "KsKSSSSsK", "KSSKSSSsK", ".KSSSSsK.", "..KssssK.", "..KKKKKK."],
  schild: ["..KKKKK..", ".KRRRRRK.", "KRRGGGRRK", "KRGGKGGRK", "KRGKYKGRK", "KRGGKGGRK", "KRRGGGRRK", ".KRRRRRK.", "..KKKKK.."],
  roep: [".KKKKKKK.", "KWWWRWWWK", "KWWWRWWWK", "KWWWRWWWK", "KWWWWWWWK", "KWWWRWWWK", ".KKKKKKK.", "..KK.....", ".K......."],
  rust: ["KKKKK....", "...K.....", "..K......", ".K..KKKK.", "KKKKK.K..", ".....K...", "....KKKK."],
  links: ["....K....", "...KK....", "..KWK....", ".KWWKKKKK", "KWWWWWWWK", ".KWWKKKKK", "..KWK....", "...KK....", "....K...."],
  duim: ["....KK....", "...KSK....", "...KSK....", "..KSSK....", "KKKSSKKKK.", "KGKSSSSSSK", "KGKSSSSSK.", "KGKSSSSSSK", "KGKSSSSSK.", "KKKKKKKKK."],
  meer: [".KK.KK.KK", ".KW.KW.KW", ".KK.KK.KK"],
  blij: [".KKKKK.", "KYYYYYK", "KYKYKYK", "KYYYYYK", "KKYYYKK", "KYKKKYK", ".KKKKK."],
  boos: [".KKKKK.", "KRRRRRK", "KRKRKRK", "KRRRRRK", "KRKKKRK", "KKRRRKK", ".KKKKK."],
  stil: [".KKKKK.", "KwwwwwK", "KwKwKwK", "KwwwwwK", "KwKKKwK", "KwwwwwK", ".KKKKK."],

  // ---- geld en algemeen
  munt: ["...KKKK...", ".KKYYYYKK.", ".KYWYYYOK.", "KYWYOOYYOK", "KYYOYYOYOK", "KYYOYYOYOK", "KYYYOOYYOK", ".KYYYYYOK.", ".KKOOOOKK.", "...KKKK..."],
  sluit: ["KK.....KK", "KWK...KWK", ".KWK.KWK.", "..KWKWK..", "...KWK...", "..KWKWK..", ".KWK.KWK.", "KWK...KWK", "KK.....KK"],
  terug: ["....K.....", "...KK.....", "..KWKKKKK.", ".KWWWWWWWK", "KWWWWWWWWK", ".KWWWWWWWK", "..KWKKKKK.", "...KK.....", "....K....."],
  kaart: ["KKKKKKKKKK", "KPPPPPPPPK", "KPRRPPPPPK", "KPPPRPPPPK", "KPPPPRRPPK", "KPPPPPPRPK", "KPPPPPRKRK", "KPPPPPPRPK", "KKKKKKKKKK"],
  rol: ["KKKKKKKK..", "KPPPPPPK..", "KPKKKKPK..", "KPPPPPPK..", "KPKKKPPK..", "KPPPPPPKK.", "KKKKKKKPPK", "......KKK."],
  beker: ["KKKKKKKKKK", "KGYYYYYYGK", "KGYWYYYYGK", ".KGYYYYGK.", "..KGYYGK..", "...KGGK...", "....KK....", "...KGGK...", "..KKKKKK.."],
  gezicht: ["..KKKKK..", ".KSSSSSK.", "KSKSSSKSK", "KSSSSSSSK", "KSSSKSSSK", "KSKSSSKSK", ".KSKKKSK.", "..KKKKK.."],
  hamer: [".KKKKKK...", "KMMMMMMK..", "KMWMMMmK..", ".KKBBKK...", "...KBK....", "...KBK....", "...KBK....", "...KBK....", "...KKK...."],
  kwast: ["......KKK", ".....KRRK", "....KRRK.", "...KBKK..", "..KBK....", ".KBK.....", "KBK......", "KK......."],
  schaar: [".K......K.", "KWK....KWK", ".KMK..KMK.", "..KMKKMK..", "...KMWK...", "..KKKKKK..", ".KRRKKRRK.", "KR.RKKR.RK", "KRRRKKRRRK", ".KKK..KKK."],
  kook: ["..K.K.K..", ".K.K.K...", "KKKKKKKKK", "KbBBBBBbK", "KbBBBBBbK", ".KbBBBbK.", "..KKKKK.."],

  // ---- uitrusting (winkeltabs)
  speer: ["........MM", ".......MMM", "......MMK.", ".....BK...", "....BK....", "...BK.....", "..BK......", ".BK.......", "BK........", "K........."],
  zwaard: ["........KK", ".......KMK", "......KMK.", ".....KMK..", "....KMK...", ".KGKMK....", "..KGK.....", ".KBKGK....", "KBK..K....", "KK........"],
  afstand: ["..KKK.....", ".KBBwK....", "KBK.w.K...", "...KKw.K..", "....KBKw..", "....KBBKwK", ".....KBKwK", "KKKKKKKBMM", ".....KBKwK", "....KBBKwK", "....KBKw..", "...KBKw...", ".KBBKw....", "..KKK....."],
  slinger: ["KK........", "KwK....KK.", ".KwK..KmMK", "..KwKKmMMK", "...KwKMMMK", "..KwKKKMK.", ".KwK...K..", "KwK.......", "KK........"],
  knots: ["...KKKK...", "..KMMMMK..", ".KMMMMBBK.", ".KMWMKBK..", "..KKK.BK..", "......BK..", "......BK..", "......BK..", "......BK..", "......KK.."],
  pantser: ["..KK..KK..", ".KMMKKMMK.", "KMMMMMMMMK", "KMWMMMMMmK", "KMMMKKMMmK", "KMMMMMMMmK", ".KMMMMMmK.", ".KmKKKKmK.", ".KMMMMMmK.", "..KKKKKK.."],
  helm: ["...RRRR...", "..RRrrRR..", "..KKKKKK..", ".KMMMMMMK.", "KMWMMMMMmK", "KMMMMMMMmK", "KMMKKKKmmK", "KMK....KmK", "KMK....KmK", ".K......K."],
  leden: ["..KKKK....", "..KMMK....", "..KMWK....", "..KMMK....", "..KMMK....", "..KMMK....", "..KMMMKK..", "..KMMMMMK.", "..KKKKKKK."],
  boven: [".KK....KK.", "KCCKKKKCCK", "KCCCCCCCCK", ".KKCCCCKK.", "..KCCCCK..", "..KCCCCK..", "..KCcCcK..", "..KCCCCK..", "..KKKKKK.."],
  onder: ["KKKKKKKK", "KCCCCCCK", "KCCCCCCK", "KCCKKCCK", "KCcKKCcK", "KCCKKCCK", "KCcKKCcK", "KKKKKKKK"],
  schoenen: ["..KKKK....", "..KBBK....", "..KBBK....", "..KBBK....", "..KBBBKKK.", "..KBBBBBBK", "..KbbbbbbK", "..KKKKKKKK"],
  mantel: ["...KKKK...", "..KRGGRK..", ".KRRRRRRK.", ".KRRRRRRK.", "KRRRRRRrRK", "KRRRRRRrRK", "KRrRRRRrRK", "KKKKKKKKKK"],
  vrienden: ["..KKK.KKK.", ".KSSSKSSSK", ".KSSSKSSSK", ".KSSSKSSSK", "..KKK.KKK.", ".KCCCKRRRK", "KCCCCKRRRR", "KCCCCKRRRR", "KKKKKKKKKK"],
  brief: ["KKKKKKKKKK", "KPKPPPPKPK", "KPPKPPKPPK", "KPPPKKPPPK", "KPPPPPPPPK", "KPPPPPPPPK", "KKKKKKKKKK"],
  lauwer: ["..K....K..", ".KCK..KCK.", "KCcK..KcCK", "KCCK..KCCK", "KcCK..KCcK", ".KCCKKCCK.", "..KCRRCK..", "...KRRK...", "..KRKKRK.."],
  druppel: ["....K....", "...KvK...", "...KVK...", "..KVVvK..", ".KVVVVvK.", "KVWVVVvvK", "KVWVVVvvK", "KvVVVVvvK", ".KvvvvvK.", "..KKKKK.."],
  vuur: ["....K....", "...KRK...", "...KRRK..", "..KRYRK..", ".KRRYYRK.", ".KRYYYRK.", "KRYYWYYRK", "KRYWWWYRK", ".KRYYYRK.", "..KKKKK.."],
  geluid: ["....K.....", "...KWK..K.", "KKKWWK...K", "KWWWWK.K.K", "KWWWWK.K.K", "KKKWWK...K", "...KWK..K.", "....K....."],
  tril: ["..KKKKK..", "K.KWWWK.K", "K.KWWWK.K", "..KWWWK..", "K.KWWWK.K", "K.KWWWK.K", "..KKMKK..", "..KKKKK.."],
  ren: ["...K...K..", "..KK..KK..", ".KWK.KWKKK", "KWWKKWWWWK", ".KWK.KWKKK", "..KK..KK..", "...K...K.."],
  dobbel: ["KKKKKKK", "KWWWWWK", "KWKWWWK", "KWWKWWK", "KWWWKWK", "KWWWWWK", "KKKKKKK"],
  kopie: ["KKKKK...", "KWWWK...", "KWKKKKKK", "KWKWWWWK", "KKKWWWWK", "..KWWWWK", "..KWWWWK", "..KKKKKK"],
  kist: [".KKKKKKKK.", "KBBBBBBBBK", "KbbbbbbbbK", "KKKKYYKKKK", "KBBBKKBBBK", "KBBBYYBBBK", "KbBBBBBBbK", "KbbbbbbbbK", "KKKKKKKKKK"],
  // ---- stats (spel/level.js)
  stropop: ["...KKKKK...", "..KYYYYYK..", "..KYKYKYK..", "..KYYYYYK..", "KKKKBBBKKKK", "KYYYYYYYYYK", "KKKKGYGKKKK", "..KYYYYYK..", "..KBBBBBK..", "..KYGYGYK..", "...KKBKK...", "....KBK....", "....KKK...."],
  prikbord: ["KKKKKKKKKKK", "KBBBBBBBBBK", "KBPPPBRPPBK", "KBPKPBPPPBK", "KBPPPBPKPBK", "KBBBBBPPPBK", "KBYYYYBBBBK", "KBYKKYBBBBK", "KBBBBBBBBBK", "KKKKKKKKKKK", "..KBK.KBK..", "..KKK.KKK.."],
  ster: ["....K....", "...KYK...", "KKKKYKKKK", "KYYYYYYYK", ".KYYWYYK.", "..KYYYK..", ".KYYKYYK.", ".KYK.KYK.", ".KK...KK."],
  pijl: ["......KKKK", ".......KMK", "......KMMK", ".....BK.KK", "....BK....", "...BK.....", "RRBK......", "RBK.......", "RRR......."],
  maan: ["..KKKK...", ".KYYYK...", "KYYKK....", "KYK......", "KYK......", "KYK......", "KYYKK....", ".KYYYK...", "..KKKK..."],
  poot: [".KK...KK.", ".KbK.KbK.", "..K...K..", "KK.....KK", "KbK.K.KbK", ".K.KbK.K.", "..KbbbK..", ".KbbbbbK.", ".KKKKKKK."],
  vaandel: ["KKKKKKKK.", "KRRRRRRK.", "KRRYRRRK.", "KRYYYRRK.", "KRRYRRRK.", "KRRRRRK..", "KRRRRK...", "KKKKK....", "K........", "K........"],
  tas: ["...KKK...", "..KBKBK..", ".KKKKKKK.", "KBBBBBBBK", "KbBBBBBbK", "KKbbbbbKK", "KBKKYKKBK", "KBBBYBBBK", "KbBBBBBbK", ".KKKKKKK."],
  fles: ["..KKK..", "..KBK..", "..KWK..", ".KKWKK.", ".KRWRK.", "KRRRRRK", "KRWRRRK", "KrRRRrK", ".KKKKK."],
  pop: ["...KKK...", "..KGGGK..", "..KKGKK..", "KKKGGGKKK", "KGGGGGGGK", "KKKGOGKKK", "..KGGGK..", "..KGKGK..", "...KBK...", "..KKBKK.."],
  bed: ["K..........", "KBK........", "KBKWWKKKKKK", "KBKWWKRRRRK", "KBBBBBBBBBK", "KBKKKKKKKBK", "KK.......KK"],
  boek: ["KKKKKKKKK.", "KBWwwwwwBK", "KBWKKKKwBK", "KBWwwwwwBK", "KBWKKKwwBK", "KBWwwwwwBK", "KBWKKKKwBK", "KBWwwwwwBK", "KBBBBBBBBK", ".KKKKKKKK."],   // het logboek
  ziel: ["....K....", "...KVK...", "..KVVK...", "..KVVVK..", ".KVVWVVK.", ".KVWWVVK.", ".KvVWVvK.", "..KvvvK..", "...KKK..."],   // Soulpoints
  // ---- de meter Germaan ↔ Romein (onderdelen/volksmeter)
  wolf: ["K.......K", "KmK...KmK", "KmmKKKmmK", "KmmmmmmmK", "KmYmmmYmK", "KmmmMmmmK", ".KmMMMmK.", "..KMKMK..", "...KKK..."],
  adelaar: ["KKK.KKK.KKK", "KGGKGGYKGGK", "KGGGKGKGGGK", "KGOGGGGGOGK", ".KGOGGGOGK.", "..KKGGGKK..", "...KGOGK...", "..KOKGKOK..", "..KK.K.KK.."],
  ...MISSIE_ICON, ...TERREIN_ICON, ...AANDENKEN_ICON, ...ETEN_ICON, ...MOVE_ICON,
  sieraad: ["..KKKKKK..", ".KGGGGGGK.", "KGK....KGK", "KGK....KGK", ".KYK..KYK.", "..K....K.."],
};

export const AMFORA = ["...KKKKK...", "....KwK....", "...KKKKK...", "KK..KLK..KK", "K.KKLLLKK.K", "K.KLLLLLK.K", ".KLLLLLLLK.", "KLLLLLLLLLK", "KLLLLLLLLLK", "KLLLLLLLLLK", "KLLLLLLLLLK", ".KLLLLLLLK.", ".KLLLLLLLK.", "..KLLLLLK..", "...KLLLK...", "....KKK...."];

const cache = new Map();
export function svgUrl(rows, map) {
  const sleutel = rows.join("/") + JSON.stringify(map);
  if (cache.has(sleutel)) return cache.get(sleutel);
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length; let rects = "";
  rows.forEach((r, y) => [...r].forEach((c, x) => { const col = map?.[c] ?? PAL[c]; if (c !== "." && col) rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${col}"/>`; }));
  const url = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${rects}</svg>`)}`;
  cache.set(sleutel, url); return url;
}
const regels = (naam, o) => { let rows = o.rows ?? ICON[naam]; if (!rows) throw new Error(`Onbekend icoon: ${naam}`); if (o.flip) rows = rows.map((r) => [...r].reverse().join("")); return rows; };

export function px(naam, k = 1, o = {}) {
  const rows = regels(naam, o), w = Math.max(...rows.map((r) => r.length)), h = rows.length;
  return `<img class="px${o.cls ? " " + o.cls : ""}" alt="" src="${svgUrl(rows, o.map)}" width="${w * k}" height="${h * k}"${o.style ? ` style="${o.style}"` : ""}>`;
}
export function icoon(naam, k = 2, o = {}) {
  const rows = regels(naam, o), img = document.createElement("img");
  img.className = `px${o.cls ? " " + o.cls : ""}`; img.alt = ""; img.src = svgUrl(rows, o.map);
  img.width = Math.max(...rows.map((r) => r.length)) * k; img.height = rows.length * k;
  return img;
}
