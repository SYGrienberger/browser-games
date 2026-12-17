// HUD en besturing tijdens een gevecht, in twee stijlen:
//  - "hout"    (het woud): houten borden, hartjes (1 hartje = 10 leven) en een duim-meter
//  - "vaandel" (de arena): rode vaandels, een amfora met wijn als leven en gezichtjes als publiek
// Alles staat óp het podium (640×360), zodat het op een liggende telefoon ook past.
// Links lopen, rechts AANVAL (klapt snel/normaal/zwaar open) en OVERIG (verdedig/uitdagen/rust).

import { AANVALLEN } from "./gevecht.js";

// ---------------------------------------------------------------- pixel-iconen
const PAL = { K: "#2b1b17", R: "#d8343c", r: "#8a1e24", W: "#fff", w: "#f3e6cc", E: "#4a2e28", e: "#2f1e1a", Y: "#f2c84a", S: "#e9b48a", s: "#b8805a", G: "#e8b830", N: "#5fbf5a" };
const ICON = {
  hart: [".KK...KK.", "KRRK.KRRK", "KRWRKRRRK", "KRRRRRRRK", "KrRRRRRrK", ".KrRRRrK.", "..KrRrK..", "...KrK...", "....K...."],
  bliksem: ["....KKK", "...KYYK", "..KYYK.", ".KYYKKK", "KYYYYYK", "KKKYYK.", "..KYK..", ".KYK...", ".KK...."],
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
};
const AMFORA = ["...KKKKK...", "....KwK....", "...KKKKK...", "KK..KLK..KK", "K.KKLLLKK.K", "K.KLLLLLK.K", ".KLLLLLLLK.", "KLLLLLLLLLK", "KLLLLLLLLLK", "KLLLLLLLLLK", "KLLLLLLLLLK", ".KLLLLLLLK.", ".KLLLLLLLK.", "..KLLLLLK..", "...KLLLK...", "....KKK...."];
const cache = new Map();
function svgUrl(rows, map) {
  const sleutel = rows.join("/") + JSON.stringify(map);
  if (cache.has(sleutel)) return cache.get(sleutel);
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length; let rects = "";
  rows.forEach((r, y) => [...r].forEach((c, x) => { const col = map?.[c] ?? PAL[c]; if (c !== "." && col) rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${col}"/>`; }));
  const url = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${rects}</svg>`)}`;
  cache.set(sleutel, url); return url;
}
export function px(naam, k = 1, o = {}) {
  let rows = o.rows ?? ICON[naam];
  if (o.flip) rows = rows.map((r) => [...r].reverse().join(""));
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length;
  return `<img class="px${o.cls ? " " + o.cls : ""}" alt="" src="${svgUrl(rows, o.map)}" width="${w * k}" height="${h * k}"${o.style ? ` style="${o.style}"` : ""}>`;
}
const LEEG = { R: "#4a2e28", r: "#2f1e1a", W: "#6a4a40" };
const HALF = ICON.hart.map((r) => [...r].map((c, x) => (x >= 5 && "RrW".includes(c) ? { R: "E", r: "e", W: "E" }[c] : c)).join(""));
function hart(v, k) { return v >= 0.75 ? px("hart", k) : v >= 0.25 ? px("hart", k, { rows: HALF }) : px("hart", k, { map: LEEG }); }
export const harten = (hp, max, k) => Array.from({ length: Math.ceil(max / 10) }, (_, i) => hart((hp - i * 10) / 10, k)).join("");
export const bliksems = (sta, max, k) => Array.from({ length: Math.ceil(max / 10) }, (_, i) => px("bliksem", k, sta - i * 10 >= 5 ? {} : { map: { Y: "#5a4a2a" }, cls: "dof" })).join("");
function amfora(level, k) {
  const top = 3, bodem = AMFORA.length - 2, grens = Math.round(bodem - (bodem - top) * Math.max(0, Math.min(1, level)));
  const rows = AMFORA.map((r, y) => r.replace(/L/g, y >= grens ? (y === grens ? "H" : "L") : "D"));
  return px("", k, { rows, map: { L: "#c8323a", H: "#ff8a7a", D: "#3a2420", w: "#c9b48e" } });
}
const kosten = (n, k = 0.8) => Array.from({ length: n }, () => px("bliksem", k)).join("");

// ---------------------------------------------------------------- HUD + knoppen
const el = (tag, cls, html = "") => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const OVERIG = [["verdedig", "VERDEDIG", "schild", `+10${px("bliksem", 0.8)}`], ["uitdagen", "UITDAGEN", "roep", px("duim", 0.8)], ["rust", "RUST", "rust", `+25${px("bliksem", 0.8)}`]];
const SNELHEID = { snel: 1, normaal: 2, zwaar: 3 };

export function maakHud(stage, { thema, publiekNaam = "PUBLIEK", kies }) {
  const laag = el("div", `spelhud t-${thema}`);
  stage.append(laag);
  const hout = thema === "hout";

  // per kant: portret (hout) of vaandel met amfora
  const kant = (w) => {
    const h = el("div", `zij ${w} ${hout ? "plank" : "vaandel"}`);
    h.innerHTML = hout
      ? `<div class="kader"><canvas class="portret"></canvas></div><div class="info"><div class="naam o"></div><div class="rij hp"></div><div class="rij sta"></div></div>`
      : `<div class="naam o"></div><div class="vrij"><div class="kruik"></div><div class="info"><div class="getal o"></div><div class="rij sta"></div></div></div>`;
    laag.append(h); return h;
  };
  const Z = { a: kant("a"), b: kant("b") };
  const pub = el("div", `pub ${hout ? "plank" : ""}`, hout
    ? `<small class="o">${publiekNaam}</small><div class="schaal">${px("duim", 1.1, { style: "transform:rotate(180deg)", map: { S: "#d8846a" } })}<div class="balk"><i></i></div>${px("duim", 1.1)}</div>`
    : `<span class="o">${publiekNaam}</span><div class="gezichten">${px("boos", 1.4)}${px("boos", 1.4, { map: { R: "#e87a3a" } })}${px("stil", 1.4)}${px("blij", 1.4, { map: { Y: "#9ccf5a" } })}${px("blij", 1.4)}</div>`);
  laag.append(pub);

  // knoppen
  const knop = (cls, html, id) => { const b = el("button", `kn ${cls}`, html); b.dataset.id = id ?? ""; laag.append(b); return b; };
  const pijl = (flip) => px("links", 2.2, { flip, map: hout ? {} : { W: "#c8323a" } });
  const K = {
    terug: knop("loop l", pijl(false), "terug"),
    vooruit: knop("loop r", pijl(true), "vooruit"),
    overig: knop("meer", `${px("meer", 2.2, { map: hout ? {} : { W: "#c8323a" } })}<span${hout ? ' class="o"' : ""}>OVERIG</span>`),
    aanval: knop("aanval", `${px("vuist", 2.2)}<span class="o">AANVAL</span>`),
  };
  const lijst = (naam) => { const l = el("div", `lijst lijst-${naam} ${hout ? "" : "rol"}`); laag.append(l); return l; };
  const L = { aanval: lijst("aanval"), overig: lijst("overig") };
  let open = null, magKiezen = false, opties = {};
  const toon = (m) => { open = open === m ? null : m; for (const k of ["aanval", "overig"]) { L[k].classList.toggle("open", open === k); K[k].classList.toggle("on", open === k); } };
  K.aanval.onclick = () => magKiezen && toon("aanval");
  K.overig.onclick = () => magKiezen && toon("overig");
  K.terug.onclick = () => magKiezen && opties.terug?.mag && kies("terug");
  K.vooruit.onclick = () => magKiezen && opties.vooruit?.mag && kies("vooruit");

  function regel(id, naam, icoon, rechts, o) {
    const b = el("button", `optie${o.mag ? "" : " uit"}`, `${icoon}<b${hout ? ' class="o"' : ""}>${naam}</b><span${hout ? ' class="o"' : ""}>${o.mag ? rechts : o.waarom ?? ""}</span>`);
    b.disabled = !o.mag;
    b.onclick = () => { if (!magKiezen || !o.mag) return; toon(null); kies(id); };
    return b;
  }
  function vulLijsten() {
    L.aanval.replaceChildren(...Object.entries(AANVALLEN).map(([id, A]) =>
      regel(id, A.naam.toUpperCase(), hout ? "" : px("vuist", 1.1), `${Math.round(opties[id].kans * 100)}% ${kosten(SNELHEID[id])}`, opties[id])));
    L.overig.replaceChildren(...OVERIG.map(([id, naam, icoon, rechts]) => regel(id, naam, px(icoon, 1.1), rechts, opties[id])));
  }

  let laatst = {};
  laag.classList.add("wacht");
  return {
    laag,
    // portretten: een canvas per kant dat main.js vult
    portret: (w) => Z[w].querySelector("canvas.portret"),
    bij(g) {
      for (const w of ["a", "b"]) {
        const s = g[w], z = Z[w];
        const hp = hout ? harten(s.hp, s.maxHp, 1.2) : amfora(s.hp / s.maxHp, 2);
        const sta = bliksems(s.sta, s.maxSta, hout ? 0.9 : 0.95);
        const sleutel = `${s.naam}|${hp.length}|${s.hp}|${s.sta}`;
        if (laatst[w] === sleutel) continue;
        laatst[w] = sleutel;
        z.querySelector(".naam").textContent = s.naam.toUpperCase();
        if (hout) z.querySelector(".hp").innerHTML = hp;
        else { z.querySelector(".kruik").innerHTML = hp; z.querySelector(".getal").textContent = `${s.hp}/${s.maxHp}`; }
        z.querySelector(".sta").innerHTML = sta;
      }
      const p = g.publiek;
      if (hout) {
        const m = pub.querySelector(".balk i");
        Object.assign(m.style, p >= 0 ? { left: "50%", right: `${50 - p / 2}%`, background: "" } : { right: "50%", left: `${50 + p / 2}%`, background: "#d8454a" });
      } else {
        const i = Math.max(0, Math.min(4, Math.round((p + 100) / 50)));
        pub.querySelectorAll(".gezichten .px").forEach((f, j) => f.classList.toggle("aan", j === i));
      }
      pub.classList.toggle("vol", Math.abs(p) >= 100);
    },
    knoppen(aan, o) {
      magKiezen = aan; opties = o ?? opties;
      laag.classList.toggle("wacht", !aan);
      if (!aan) toon(null);
      if (o) vulLijsten();
      K.terug.disabled = !aan || !o?.terug.mag; K.vooruit.disabled = !aan || !o?.vooruit.mag;
      K.aanval.disabled = K.overig.disabled = !aan;
    },
    sluit: () => toon(null),
  };
}
