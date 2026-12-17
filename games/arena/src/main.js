// Arena van Noviomagus: titelscherm, karaktermaker en gevechten.
import "./style.css";
import { SKINS, LENGTE, BUIK, SCHOUDERS, HAIRCOLORS, LAYERS, POSES, buildFigure, applyPose, blendPose, walkPose, makeRenderer, cm } from "./figuur.js";
import { maakStrijder, maakGevecht, doe, kiesActie, opties, AANVALLEN, WAPENS } from "./gevecht.js";
import { TEGENSTANDERS, tegenstander } from "./tegenstanders.js";
import { ITEMS, ITEM, SLOTS, VERF, TRAINING, trainPrijs, vulAan, uitrustingLook, vechtwaarden } from "./winkel.js";
import { PATTERNS } from "./figuur.js";

const app = document.getElementById("app");
const el = (tag, attrs = {}, ...kids) => { const e = Object.assign(document.createElement(tag), attrs); e.append(...kids.filter((k) => k != null && k !== false)); return e; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
function tween(ms, f) {
  return new Promise((res) => {
    const t0 = performance.now();
    const step = (now) => { const t = Math.min(1, (now - t0) / ms); f(t); t < 1 ? requestAnimationFrame(step) : res(); };
    requestAnimationFrame(step);
  });
}

// ------------------------------------------------------------------ opslag

const KEY = "arena.v1";
const DEMO = new URLSearchParams(location.search).has("demo");   // ?demo=0..2: meteen een gevecht, zonder op te slaan
const NAMEN = ["Brinno", "Civilis", "Verax", "Flavus", "Gannascus", "Chariovalda", "Hrodo", "Hulda", "Wigbert", "Sjoerd"];
let save = (() => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s?.ch ? vulAan(s) : null; } catch { return null; } })();
function bewaar() { if (DEMO) return; save.t = Date.now(); localStorage.setItem(KEY, JSON.stringify(save)); window.GGAccount?.changed(); toonBeurs(); }
function toonBeurs() { document.getElementById("beurs").textContent = save?.ch ? `${save.goud} sestertii · ${save.winst} gewonnen` : ""; }
const startAccount = () => window.GGAccount?.init({
  game: "arena", badge: false,
  snapshot: () => save ?? {},
  merge: (srv) => {
    if (srv?.ch && (!save?.ch || (srv.t ?? 0) > (save.t ?? 0))) { save = vulAan(srv); localStorage.setItem(KEY, JSON.stringify(save)); toonBeurs(); if (scherm === "titel") titel(); if (scherm === "kamp") kamp(); }
    return save ?? srv ?? {};
  },
});
if (window.GGAccount) startAccount(); else addEventListener("ggaccount:ready", startAccount, { once: true });

const nieuwKarakter = () => ({ naam: NAMEN[Math.floor(Math.random() * NAMEN.length)], huid: 2, lengte: 1, buik: 1, schouders: 1, kapsel: "knot", haarkleur: 3, baard: "kort" });
const lookVan = (ch, uitrusting) => ({ ...uitrusting, ch, haar: { id: ch.kapsel, kleur: HAIRCOLORS[ch.haarkleur] }, baard: { id: ch.baard } });
const lookSpeler = (s = save, aan = s.aan) => lookVan(s.ch, uitrustingLook(aan, s.verf));
const lookTegen = (t) => ({ ...t.uitrusting, ch: t.ch, haar: t.haar, baard: t.baard });

// ------------------------------------------------------------------ podium (640×360, geschaald)

const R = makeRenderer(200, 360, 2.3, 1.02);   // gedeelde renderer voor de figuren op het podium
const GROND = 318;                              // y van de voeten
const VOET = 187;                               // y van de voeten binnen een figuur-canvas
let scherm = "", loop = null;
function podium(bg) {
  const wrap = el("div", { className: "wrap" }), stage = el("div", { className: "stage" });
  stage.append(el("img", { className: "bg", src: bg, alt: "" }));
  wrap.append(stage);
  const fit = () => { stage.style.transform = `scale(${wrap.clientWidth / 640})`; };
  new ResizeObserver(fit).observe(wrap);
  return { wrap, stage };
}
// Een figuur op het podium: model + eigen canvas + schaduw.
function figuur(stage, look, x, yaw) {
  const f = { rig: buildFigure(look), x, yaw, pose: structuredClone(POSES.staan), dy: 0, val: 0, flits: 0, adem: true, look };
  f.schaduw = el("div", { className: "shadow" }); f.canvas = el("canvas", { className: "fig" });
  stage.append(f.schaduw, f.canvas);
  return f;
}
function tekenFiguur(f, now) {
  let p = f.pose;
  if (f.adem) { p = structuredClone(p); const a = Math.sin(now / 420 + f.x); p.lean += a * 1.3; p.R[2] += a * 3; p.L[2] -= a * 2; }
  applyPose(f.rig, p, f.dy);
  f.rig.root.rotation.x = -f.val * 1.45;
  R.draw(f.rig.root, f.canvas, f.yaw, f.flits);
  f.canvas.style.left = `${Math.round(f.x - 180)}px`; f.canvas.style.top = `${GROND - VOET}px`;
  f.schaduw.style.left = `${Math.round(f.x - 35 - f.val * 30 * Math.sign(-f.yaw))}px`; f.schaduw.style.top = `${GROND - 7}px`;
  f.schaduw.style.width = `${70 + f.val * 70}px`;
}
function startLoop(fs) {
  cancelAnimationFrame(loop);
  const tick = (now) => { for (const f of fs()) tekenFiguur(f, now); loop = requestAnimationFrame(tick); };
  loop = requestAnimationFrame(tick);
}
const naarPose = (f, doel, ms) => { const van = f.pose, d = typeof doel === "string" ? POSES[doel] : doel; return tween(ms, (t) => { f.pose = blendPose(van, d, ease(t)); }); };
async function loop_(f, naarX, ms) {
  const van = f.x, basis = structuredClone(POSES.staan), stappen = Math.max(1, Math.round(Math.abs(naarX - van) / 40));
  await tween(ms, (t) => { f.x = van + (naarX - van) * t; f.pose = walkPose(basis, t * Math.PI * 2 * stappen); f.dy = Math.abs(Math.sin(t * Math.PI * 2 * stappen)) * 0.025; });
  f.pose = basis; f.dy = 0;
}

// ------------------------------------------------------------------ titelscherm

function titel() {
  scherm = "titel";
  const { wrap, stage } = podium("/bg/arena2.webp");
  stage.append(el("div", { className: "titel", innerHTML: "ARENA<small>VAN NOVIOMAGUS</small>" }), el("div", { className: "sub", textContent: "Een Batavier vecht zich een naam bij elkaar" }));
  const menu = el("div", { className: "menu" });
  let figs = [];
  if (save?.ch) {
    const f = figuur(stage, lookSpeler(), 200, 35); figs = [f];
    const t = tegenstander(save.tegen);
    stage.append(el("div", { className: "kaart", innerHTML: `<b>${esc(save.ch.naam)}</b>Overwinningen: ${save.winst}<br>Verloren: ${save.verlies}<br>Sestertii: ${save.goud}<br><br>Volgende tegenstander:<br><span style="color:#e8b830">${esc(t.naam)}</span>` }));
    menu.append(el("button", { className: "hoofd", textContent: "Naar het kamp", onclick: () => kamp() }), el("button", { textContent: "⚔ Meteen ten strijde", onclick: () => gevecht() }));
  } else {
    const f = figuur(stage, lookTegen(TEGENSTANDERS[2]), 470, -35); figs = [f];
    menu.append(el("button", { className: "hoofd", textContent: "Maak je strijder", onclick: () => maker() }));
  }
  app.replaceChildren(wrap, menu);
  startLoop(() => figs);
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ------------------------------------------------------------------ karaktermaker

function maker() {
  scherm = "maker";
  cancelAnimationFrame(loop);
  const ch = structuredClone(save?.ch ?? nieuwKarakter());
  const MR = makeRenderer(200, 174, 2.3, 1.02);
  let yaw = 25, spin = true, drag = null, kleding = true, rig;
  const canvas = el("canvas"), bord = el("div", { className: "naambord" });
  const preview = el("div", { className: "preview" }, bord, el("div", { className: "shadow" }), canvas);
  const bouw = () => { rig = buildFigure(lookVan(ch, kleding ? uitrustingLook(save?.aan ?? vulAan({}).aan, save?.verf ?? vulAan({}).verf) : {})); applyPose(rig, POSES.staan); bord.textContent = (ch.naam || "?").toUpperCase(); };
  canvas.onpointerdown = (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = (e) => { if (drag !== null) { yaw += (e.clientX - drag) * 0.8; drag = e.clientX; } };
  canvas.onpointerup = () => (drag = null);

  const sec = (t, ...k) => el("div", { className: "sec" }, el("b", { textContent: t.toUpperCase() }), ...k);
  const keuzes = (lijst, key, label) => el("div", { className: "chips" }, ...lijst.map((v, i) => { const id = v.id ?? i; return el("button", { textContent: label(v), className: ch[key] === id ? "on" : "", onclick: () => { ch[key] = id; teken(); } }); }));
  const stalen = (kleuren, key) => el("div", { className: "chips" }, ...kleuren.map((c, i) => { const b = el("button", { className: "sw" + (ch[key] === i ? " on" : ""), title: `Kleur ${i + 1}`, onclick: () => { ch[key] = i; teken(); } }); b.style.background = c; return b; }));
  let tab = "lichaam";
  const panel = el("div", { className: "panel" });
  function teken() {
    const naam = el("input", { className: "naam", value: ch.naam, maxLength: 16, placeholder: "Naam", oninput: () => { ch.naam = naam.value.trim(); bord.textContent = (ch.naam || "?").toUpperCase(); } });
    const tabs = el("div", { className: "tabs" }, ...[["lichaam", "Lichaam"], ["haar", "Haar & baard"]].map(([id, t]) => el("button", { textContent: t, className: tab === id ? "on" : "", onclick: () => { tab = id; teken(); } })));
    const kapsels = Object.entries(LAYERS.haar.items).map(([id, it]) => ({ id, naam: it.naam }));
    const baarden = Object.entries(LAYERS.baard.items).map(([id, it]) => ({ id, naam: it.naam }));
    const inhoud = tab === "lichaam"
      ? [sec("Huidskleur", stalen(SKINS, "huid")), sec("Lengte", keuzes(LENGTE, "lengte", (o) => `${o.naam} · ${cm(o.height)} cm`)), sec("Buik", keuzes(BUIK, "buik", (o) => o.naam)), sec("Schouders", keuzes(SCHOUDERS, "schouders", (o) => o.naam))]
      : [sec("Kapsel", keuzes(kapsels, "kapsel", (o) => o.naam)), sec("Haarkleur", stalen(HAIRCOLORS, "haarkleur")), sec("Baard", keuzes(baarden, "baard", (o) => o.naam))];
    panel.replaceChildren(sec("Naam", naam), tabs, ...inhoud,
      el("div", { className: "row" },
        el("button", { className: "hoofd", textContent: "Klaar ⚔", onclick: klaar }),
        el("button", { textContent: "🎲 Willekeurig", onclick: () => { const n = ch.naam; Object.assign(ch, nieuwKarakter(), { naam: n, huid: rnd(10), lengte: rnd(3), buik: rnd(3), schouders: rnd(3), kapsel: kapsels[rnd(10)].id, haarkleur: rnd(HAIRCOLORS.length), baard: baarden[rnd(baarden.length)].id }); teken(); } }),
        el("button", { textContent: kleding ? "Zonder kleding" : "Met uitrusting", onclick: () => { kleding = !kleding; teken(); } }),
        save?.ch ? el("button", { textContent: "Annuleren", onclick: () => kamp() }) : null));
    bouw();
  }
  function klaar() {
    if (!ch.naam) ch.naam = NAMEN[rnd(NAMEN.length)];
    save = vulAan({ ...save, ch });
    bewaar(); kamp();
  }
  teken();
  app.replaceChildren(el("div", { className: "maker" }, preview, panel));
  const tick = () => { if (scherm !== "maker") return; if (spin && drag === null) yaw += 0.8; MR.draw(rig.root, canvas, yaw); loop = requestAnimationFrame(tick); };
  tick();
}
const rnd = (n) => Math.floor(Math.random() * n);

// ------------------------------------------------------------------ kamp: smid, kleermaker, training

const STATNAAM = { hp: "Leven", sta: "Uithouding", kracht: "Kracht", beh: "Behendigheid", pantser: "Pantser", charisma: "Charisma" };
const bonusTekst = (b = {}) => Object.entries(b).map(([k, v]) => `${v > 0 ? "+" : "−"}${Math.abs(v)} ${STATNAAM[k].toLowerCase()}`).join(" · ");
const BLOKTEKST = (b) => `blokt ${Math.round((1 - b) * 100)}%`;

function kamp(open = null) {
  scherm = "kamp";
  const { wrap, stage } = podium("/bg/kamp1.webp");
  const f = figuur(stage, lookSpeler(), 262, 28);
  startLoop(() => [f]);
  let pas = null;            // item dat je aan het passen bent (nog niet gekocht/aan)
  let winkel = open, tab = null;
  const herbouw = () => { f.rig = buildFigure(lookSpeler(save, pas ? { ...save.aan, [pas.slot]: pas.id } : save.aan)); };

  // houten bordjes in het kamp
  const bord = (tekst, x, y, doel) => { const b = el("button", { className: "bord", textContent: tekst, onclick: () => kies(doel) }); b.style.left = `${x}px`; b.style.top = `${y}px`; stage.append(b); return b; };
  const borden = { smid: bord("SMID", 118, 176, "smid"), training: bord("TRAINING", 330, 212, "training"), kleermaker: bord("KLEERMAKER", 504, 176, "kleermaker"), arena: bord("ARENA →", 548, 318, "arena") };
  const naam = el("div", { className: "kampnaam", textContent: `KAMP VAN ${save.ch.naam.toUpperCase()}` });
  stage.append(naam);
  const fxK = (tekst, kleur) => { const e = el("div", { className: `fx ${kleur}`, textContent: tekst }); e.style.left = `${f.x}px`; e.style.top = `${GROND - 190}px`; stage.append(e); setTimeout(() => e.remove(), 950); };

  const info = el("div", { className: "kaartk" }), paneel = el("div", { className: "panel winkel" });
  app.replaceChildren(wrap, el("div", { className: "kampgrid" }, info, paneel));

  function kies(doel) {
    if (doel === "arena") return gevecht();
    winkel = doel; tab = doel === "training" ? null : SLOTS[doel][0][0]; pas = null; herbouw(); teken();
    paneel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  // statistieken, met wat er verandert als je het gepaste item aantrekt
  function tekenInfo() {
    const nu = vechtwaarden(save), straks = pas ? vechtwaarden(save, { ...save.aan, [pas.slot]: pas.id }) : nu;
    const rij = (k, label, fmt = (v) => v) => {
      const a = nu[k], b = straks[k], d = typeof a === "number" ? b - a : 0;
      return `<tr><td>${label}</td><td>${fmt(b)}${d ? ` <span class="${(k === "blok" ? -d : d) > 0 ? "beter" : "slechter"}">${(k === "blok" ? -d : d) > 0 ? "▲" : "▼"}</span>` : ""}</td></tr>`;
    };
    info.innerHTML = `<b>${esc(save.ch.naam)}</b><table>
      ${rij("hp", "Leven")}${rij("sta", "Uithouding")}${rij("kracht", "Kracht")}${rij("beh", "Behendigheid")}${rij("pantser", "Pantser")}${rij("charisma", "Charisma")}
      <tr><td>Wapen</td><td>${WAPENS[straks.wapen].naam} (${WAPENS[straks.wapen].bereik === 2 ? "lang" : "kort"})</td></tr>
      ${rij("blok", "Schild", BLOKTEKST)}</table>
      <div class="geld">${save.goud} sestertii</div>
      <div class="stand">${save.winst} gewonnen · ${save.verlies} verloren</div>
      <button class="hoofd grootknop" id="naarArena">⚔ Naar de arena</button>
      <div class="volgende">tegen ${esc(tegenstander(save.tegen).naam)}</div>
      <button id="spiegel">Uiterlijk aanpassen</button>`;
    info.querySelector("#naarArena").onclick = () => gevecht();
    info.querySelector("#spiegel").onclick = () => maker();
  }
  function teken() {
    for (const [k, b] of Object.entries(borden)) b.classList.toggle("on", k === winkel);
    tekenInfo();
    if (!winkel) {
      paneel.replaceChildren(el("div", { className: "welkom" },
        el("b", { textContent: "WELKOM IN HET KAMP" }),
        el("p", { textContent: "Hier geef je je sestertii uit. Bij de smid koop je wapens, schilden, pantser en helmen. De kleermaker heeft kleding, mantels en sieraden, en verft alles in jouw kleuren. Bij de training word je sterker." }),
        el("div", { className: "row" }, ...[["smid", "Smid"], ["kleermaker", "Kleermaker"], ["training", "Training"]].map(([d, t]) => el("button", { textContent: t, onclick: () => kies(d) })))));
      return;
    }
    if (winkel === "training") return tekenTraining();
    const tabs = el("div", { className: "tabs" }, ...SLOTS[winkel].map(([s, t]) => el("button", { textContent: t, className: tab === s ? "on" : "", onclick: () => { tab = s; pas = null; herbouw(); teken(); } })));
    const kaarten = ITEMS.filter((i) => i.winkel === winkel && i.slot === tab).map((it) => {
      const heb = save.bezit.includes(it.id), aan = save.aan[it.slot] === it.id, gepast = pas?.id === it.id;
      const extra = [bonusTekst(it.bonus), it.blok ? BLOKTEKST(it.blok) : "", it.slot === "wapen" ? `${WAPENS[it.look.id].schade.join("–")} schade, ${WAPENS[it.look.id].bereik === 2 ? "lang" : "kort"} bereik` : ""].filter(Boolean).join(" · ");
      const knop = aan ? el("button", { disabled: true, textContent: "Aan" })
        : heb ? el("button", { className: "hoofd", textContent: "Aantrekken", onclick: (e) => { e.stopPropagation(); trekAan(it); } })
        : el("button", { className: "hoofd", disabled: save.goud < it.prijs, textContent: `Kopen · ${it.prijs}`, title: save.goud < it.prijs ? `Je hebt ${save.goud} sestertii` : "", onclick: (e) => { e.stopPropagation(); koop(it); } });
      return el("div", { className: `item${aan ? " aan" : ""}${gepast ? " gepast" : ""}`, onclick: () => { pas = aan ? null : it; herbouw(); teken(); } },
        el("div", { className: "inaam", textContent: it.naam }),
        el("div", { className: "iprijs", textContent: heb ? "in bezit" : it.prijs ? `${it.prijs} sestertii` : "gratis" }),
        extra ? el("div", { className: "ibonus", textContent: extra }) : null,
        it.tekst ? el("div", { className: "itekst", textContent: it.tekst }) : null, knop);
    });
    paneel.replaceChildren(el("div", { className: "kop", textContent: winkel === "smid" ? "DE SMID" : "DE KLEERMAKER" }), tabs,
      el("div", { className: "hint", textContent: "Klik op iets om het te passen. Rechts zie je wat het doet." }),
      el("div", { className: "items" }, ...kaarten), verf() ?? "");
  }
  // gratis verven van wat je aan hebt
  function verf() {
    const rij = (label, key, lijst = VERF) => el("div", { className: "verfrij" }, el("span", { textContent: label }),
      el("div", { className: "chips" }, ...lijst.map((c) => { const b = el("button", { className: "sw" + (save.verf[key] === c ? " on" : ""), onclick: () => { save.verf[key] = c; bewaar(); herbouw(); teken(); } }); b.style.background = c; return b; })));
    const it = ITEM[pas && pas.slot === tab ? pas.id : save.aan[tab]];
    if (!it?.kleur) return null;
    const rijen = it.kleur === "boven" ? [rij("Stof", "boven"), rij("Rand", "trim")] : it.kleur === "schild" ? [rij("Kleur 1", "schild"), rij("Kleur 2", "schild2"),
      el("div", { className: "verfrij" }, el("span", { textContent: "Patroon" }), el("div", { className: "chips" }, ...PATTERNS.map((p) => el("button", { textContent: p, className: save.verf.patroon === p ? "on" : "", onclick: () => { save.verf.patroon = p; bewaar(); herbouw(); teken(); } }))))] : [rij("Kleur", it.kleur)];
    return el("div", { className: "verf" }, el("b", { textContent: "VERVEN (GRATIS)" }), ...rijen);
  }
  async function koop(it) {
    if (save.goud < it.prijs) return;
    save.goud -= it.prijs; save.bezit.push(it.id); save.aan[it.slot] = it.id; pas = null; bewaar();
    herbouw(); teken(); fxK(`−${it.prijs} sestertii`, "geel");
    await naarPose(f, "juich", 250); await tween(220, (t) => { f.dy = Math.sin(t * Math.PI) * 0.06; }); await naarPose(f, "staan", 300);
  }
  function trekAan(it) { save.aan[it.slot] = it.id; pas = null; bewaar(); herbouw(); teken(); }

  function tekenTraining() {
    const nu = vechtwaarden(save);
    const rijen = TRAINING.map((t) => {
      const niveau = save.training[t.id] ?? 0, prijs = trainPrijs(niveau);
      return el("div", { className: "train" },
        el("div", {}, el("div", { className: "inaam", textContent: `${t.naam} · niveau ${niveau}` }), el("div", { className: "itekst", textContent: `${t.tekst}. Nu ${nu[t.stat]}, wordt ${nu[t.stat] + t.per}.` })),
        el("button", { className: "hoofd", disabled: save.goud < prijs, textContent: `Trainen · ${prijs}`, onclick: () => train(t, prijs) }));
    });
    paneel.replaceChildren(el("div", { className: "kop", textContent: "TRAINING" }),
      el("div", { className: "hint", textContent: "Elke training wordt iets duurder. Je sterker maken blijft voor altijd." }), ...rijen);
  }
  let bezig = false;
  async function train(t, prijs) {
    if (bezig || save.goud < prijs) return;
    bezig = true;
    save.goud -= prijs; save.training[t.id] = (save.training[t.id] ?? 0) + 1; bewaar(); teken();
    const oefening = { kracht: ["stoot_aan", "stoot"], beh: ["verdedig", "stoot"], hp: ["borst", "staan"], sta: ["uitpuffen", "staan"], charisma: ["juich", "borst"] }[t.id];
    for (let i = 0; i < 2; i++) { await naarPose(f, oefening[0], 200); await naarPose(f, oefening[1], 160); }
    fxK(`+${t.per} ${t.naam.toUpperCase()}`, "groen");
    await naarPose(f, "staan", 280);
    bezig = false;
  }
  teken();
}

// ------------------------------------------------------------------ gevecht

// vak → x op het podium; elke strijder staat een stukje terug in zijn vak, zodat ze elkaar niet overlappen
const vakX = (v, w = "a") => 64 + v * 64 + (w === "a" ? -14 : 14);
const ROEP = ["Kom maar op!", "Voor de Bataven!", "Is dat alles, Romein?", "Hoor ze juichen!", "Noviomagus kijkt mee!"];

async function gevecht() {
  scherm = "gevecht";
  const T = tegenstander(save.tegen);
  const g = maakGevecht(
    maakStrijder({ naam: save.ch.naam, kant: "a", ...vechtwaarden(save), x: 1 }),
    maakStrijder({ naam: T.naam, kant: "b", wapen: T.uitrusting.wapen.id, ...T.stats, x: 7 }));
  const { wrap, stage } = podium("/bg/arena1.webp");
  const F = { a: figuur(stage, lookSpeler(), -60, 62), b: figuur(stage, lookTegen(T), 700, -62) };
  startLoop(() => [F.a, F.b]);

  // HUD
  const hud = (w) => {
    const h = el("div", { className: `hud ${w}` });
    h.innerHTML = `<div class="naam"></div><div class="bar hp"><b></b><i></i><span></span></div><div class="bar sta"><i></i></div>`;
    stage.append(h); return h;
  };
  const H = { a: hud("a"), b: hud("b") };
  const pub = el("div", { className: "publiek", innerHTML: `PUBLIEK<div class="meter"><i></i></div>` });
  const ticker = el("div", { className: "ticker" }), banner = el("div", { className: "banner" }), groot = el("div", { className: "groot" });
  stage.append(pub, ticker, banner, groot);
  function hudBij() {
    for (const w of ["a", "b"]) {
      const s = g[w], h = H[w], pct = (s.hp / s.maxHp) * 100;
      h.querySelector(".naam").textContent = s.naam.toUpperCase();
      h.querySelector(".hp i").style.width = `${pct}%`; h.querySelector(".hp b").style.width = `${pct}%`;
      h.querySelector(".hp span").textContent = `${s.hp}/${s.maxHp}`;
      h.querySelector(".sta i").style.width = `${(s.sta / s.maxSta) * 100}%`;
    }
    const m = pub.querySelector("i"), p = g.publiek;
    Object.assign(m.style, p >= 0 ? { right: "50%", left: `${50 - p / 2}%`, background: "#5fbf5a" } : { left: "50%", right: `${50 + p / 2}%`, background: "#d8454a" });
    pub.classList.toggle("vol", Math.abs(p) >= 100);
  }
  let tickerT;
  const roep = (tekst) => { ticker.textContent = tekst; ticker.classList.add("aan"); clearTimeout(tickerT); tickerT = setTimeout(() => ticker.classList.remove("aan"), 1800); };
  const fx = (x, y, tekst, kleur) => { const e = el("div", { className: `fx ${kleur}`, textContent: tekst }); e.style.left = `${x}px`; e.style.top = `${y}px`; stage.append(e); setTimeout(() => e.remove(), 950); };
  function vonken(x, y, kleuren, n = 10, kracht = 1) {
    for (let i = 0; i < n; i++) {
      const v = el("div", { className: "vonk" }); v.style.background = kleuren[i % kleuren.length]; stage.append(v);
      const a = Math.random() * Math.PI * 2, s = (20 + Math.random() * 30) * kracht;
      tween(380 + Math.random() * 200, (t) => { v.style.left = `${x + Math.cos(a) * s * t}px`; v.style.top = `${y + Math.sin(a) * s * t + 30 * t * t}px`; v.style.opacity = 1 - t; }).then(() => v.remove());
    }
  }
  function confetti(n) {
    for (let i = 0; i < n; i++) {
      const v = el("div", { className: "vonk" }); v.style.background = ["#e8b830", "#e4dcc6", "#b8323a", "#5fbf5a"][i % 4]; stage.append(v);
      const x = 30 + Math.random() * 580, y0 = 40 + Math.random() * 40, dx = (Math.random() - 0.5) * 30;
      tween(1200 + Math.random() * 800, (t) => { v.style.left = `${x + dx * t + Math.sin(t * 9 + i) * 4}px`; v.style.top = `${y0 + t * 190}px`; v.style.opacity = t > 0.8 ? (1 - t) * 5 : 1; }).then(() => v.remove());
    }
  }
  const schud = () => { stage.classList.remove("schud"); void stage.offsetWidth; stage.classList.add("schud"); };
  const rustPose = (w) => (g[w].verdedigt ? "verdedig" : g[w].sta < g[w].maxSta * 0.2 ? "uitpuffen" : "staan");

  // knoppen
  const acties = el("div", { className: "acties" });
  app.replaceChildren(wrap, acties);
  const KNOPPEN = [
    ["Lopen", [["terug", "← Terug", "A"], ["vooruit", "Vooruit →", "D"]]],
    ["Aanval", [["snel", "Snel", "1"], ["normaal", "Normaal", "2"], ["zwaar", "Zwaar", "3"]]],
    ["Overig", [["verdedig", "Verdedig", "S"], ["uitdagen", "Uitdagen", "W"], ["rust", "Rust", "R"]]],
  ];
  let wachten = null;
  function knoppen(aan) {
    const o = opties(g, "a");
    acties.replaceChildren(...KNOPPEN.map(([kop, rij]) => el("div", { className: "groep" }, el("small", { textContent: kop }),
      ...rij.map(([id, t, k]) => {
        const A = AANVALLEN[id], extra = A ? `${Math.round(o[id].kans * 100)}% · ⚡${A.kost}` : id === "rust" ? "+25 ⚡" : id === "uitdagen" ? "publiek" : id === "verdedig" ? "+10 ⚡" : "⚡3";
        return el("button", { className: A ? "hoofd" : "", disabled: !aan || !o[id].mag, title: o[id].mag ? "" : o[id].waarom ?? "", onclick: () => wachten?.(id) }, t, el("em", { textContent: extra }), el("kbd", { textContent: k }));
      }))));
  }
  const toetsen = { a: "terug", arrowleft: "terug", d: "vooruit", arrowright: "vooruit", 1: "snel", 2: "normaal", 3: "zwaar", s: "verdedig", w: "uitdagen", r: "rust" };
  const opToets = (e) => { const a = toetsen[e.key.toLowerCase()]; if (a && wachten && opties(g, "a")[a].mag) { e.preventDefault(); wachten(a); } };
  addEventListener("keydown", opToets);
  const kiesSpeler = () => new Promise((res) => { knoppen(true); wachten = (a) => { wachten = null; knoppen(false); res(a); }; });

  // ---- animaties per gebeurtenis
  async function speel(ev) {
    for (const e of ev) {
      if (e.type === "lopen") { const f = F[e.wie]; await loop_(f, vakX(e.naar, e.wie), 380); f.x = vakX(e.naar, e.wie); }
      else if (e.type === "aanval") await aanval(e);
      else if (e.type === "verdedig") { const f = F[e.wie]; await naarPose(f, "verdedig", 240); vonken(f.x + Math.sign(f.yaw) * 24, GROND - 110, ["#fff", "#e8e8f0"], 5, 0.4); fx(f.x, GROND - 175, "VERDEDIGT", "grijs"); }
      else if (e.type === "uitdagen") {
        const f = F[e.wie]; fx(f.x, GROND - 190, `"${ROEP[rnd(ROEP.length)]}"`, "geel");
        await naarPose(f, Math.random() < 0.5 ? "juich" : "borst", 260);
        for (let i = 0; i < 2; i++) { await tween(160, (t) => { f.dy = Math.sin(t * Math.PI) * 0.07; }); }
        await wait(200); await naarPose(f, rustPose(e.wie), 260);
      }
      else if (e.type === "rust") { const f = F[e.wie]; await naarPose(f, "uitpuffen", 300); fx(f.x, GROND - 170, `+${e.erbij} ⚡`, "groen"); await wait(350); await naarPose(f, rustPose(e.wie), 300); }
      else if (e.type === "publiek") { roep(e.tekst); if (Math.abs(e.delta) >= 10 || e.tekst.includes("Kritieke")) confetti(Math.min(60, 10 + Math.abs(e.delta) * 2)); }
      else if (e.type === "ko") await ko(e);
      hudBij();
    }
  }
  async function aanval(e) {
    const f = F[e.wie], d = F[e.wie === "a" ? "b" : "a"], dir = e.wie === "a" ? 1 : -1;
    const snel = { snel: 0.6, normaal: 1, zwaar: 1.6 }[e.soort];
    const [aan, slag] = e.wapen === "slag" ? ["klap", "slag"] : ["stoot_aan", "stoot"];
    f.canvas.style.zIndex = 3; d.canvas.style.zIndex = 2;
    const x0 = f.x;
    await naarPose(f, aan, 230 * snel);
    if (e.soort === "zwaar") await wait(120);
    const lunge = 26 + (e.soort === "zwaar" ? 10 : 0);
    await tween(110 * Math.sqrt(snel), (t) => { f.pose = blendPose(POSES[aan], POSES[slag], ease(t)); f.x = x0 + dir * lunge * t; });
    const hx = d.x - dir * 14, hy = GROND - 120;
    if (e.raak && !e.geblokt) {
      d.flits = 1; tween(260, (t) => { d.flits = 1 - t; });
      fx(d.x, GROND - 185, `-${e.schade}`, e.crit ? "geel" : "rood");
      if (e.crit) fx(d.x, GROND - 215, "KRITIEK!", "geel");
      vonken(hx, hy, ["#fff", "#ffd84a", "#ff8a4a"], e.crit ? 22 : 12, e.crit ? 1.6 : 1);
      if (e.soort === "zwaar" || e.crit) schud();
      const dx0 = d.x;
      naarPose(d, "raak", 90);
      await tween(160, (t) => { d.x = dx0 + dir * 14 * Math.sin(t * Math.PI * 0.5); });
      await wait(120);
      tween(220, (t) => { d.x = dx0 + dir * 14 * (1 - t); });
    } else if (e.geblokt) {
      naarPose(d, "verdedig", 80);
      vonken(hx, hy, ["#fff", "#c3cbd4", "#ffd84a"], 10, 0.8);
      fx(d.x, GROND - 185, `-${e.schade}`, "rood"); fx(d.x, GROND - 205, "GEBLOKT", "grijs");
      await wait(200);
    } else {
      fx(d.x, GROND - 185, "MIS", "grijs");
      const dx0 = d.x;
      await tween(140, (t) => { d.x = dx0 + dir * 18 * Math.sin(t * Math.PI * 0.5); d.pose = blendPose(POSES[rustPose(e.wie === "a" ? "b" : "a")], POSES.raak, 0.4 * t); });
      tween(240, (t) => { d.x = dx0 + dir * 18 * (1 - t); });
    }
    hudBij();
    await tween(240, (t) => { f.x = x0 + dir * lunge * (1 - ease(t)); });
    f.x = x0;
    await Promise.all([naarPose(f, rustPose(e.wie), 220), g[e.wie === "a" ? "b" : "a"].hp > 0 ? naarPose(d, rustPose(e.wie === "a" ? "b" : "a"), 260) : null]);
  }
  async function ko(e) {
    const f = F[e.wie], w = F[e.winnaar];
    f.adem = false;
    await naarPose(f, "raak", 120);
    await tween(700, (t) => { const b = t < 0.75 ? (t / 0.75) ** 2 : 1 - Math.sin(((t - 0.75) / 0.25) * Math.PI) * 0.06; f.val = b; });
    vonken(f.x - Math.sign(f.yaw) * 40, GROND - 6, ["#d9b46a", "#b8955a"], 16, 1);
    await wait(300);
    await naarPose(w, "juich", 300);
    for (let i = 0; i < 3; i++) await tween(260, (t) => { w.dy = Math.sin(t * Math.PI) * 0.1; });
  }

  // ---- verloop
  hudBij();
  groot.innerHTML = `${esc(save.ch.naam.toUpperCase())}<small>tegen</small>${esc(T.naam.toUpperCase())}<small>${esc(T.titel)}</small>`;
  groot.style.fontSize = "14px";
  await Promise.all([loop_(F.a, vakX(g.a.x, "a"), 1300), loop_(F.b, vakX(g.b.x, "b"), 1300)]);
  await wait(900);
  groot.style.fontSize = ""; groot.innerHTML = "VECHT!"; confetti(30); roep("Het publiek van Noviomagus joelt!");
  await wait(800); groot.innerHTML = "";
  while (!g.klaar && scherm === "gevecht") {
    banner.textContent = "JOUW BEURT";
    const a = await kiesSpeler();
    banner.textContent = "";
    await speel(doe(g, a));
    if (g.klaar) break;
    banner.textContent = `${T.naam.toUpperCase()} IS AAN ZET`;
    await wait(450);
    await speel(doe(g, kiesActie(g, "b")));
  }
  removeEventListener("keydown", opToets);
  if (scherm !== "gevecht") return;
  banner.textContent = "";
  const gewonnen = g.klaar === "a";
  const bonus = Math.max(0, Math.round(g.publiek / 10));
  const buit = gewonnen ? T.beloning + bonus : 5;
  save.goud += buit;
  if (gewonnen) { save.winst++; save.tegen++; } else save.verlies++;
  bewaar();
  groot.innerHTML = gewonnen
    ? `OVERWINNING!<small>+${T.beloning} sestertii${bonus ? ` · +${bonus} van het publiek` : ""}</small>`
    : `VERSLAGEN<small>Het publiek heeft medelijden: +5 sestertii</small>`;
  if (gewonnen) confetti(80);
  acties.replaceChildren(el("div", { className: "menu" },
    el("button", { className: "hoofd", textContent: gewonnen ? "⚔ Volgende tegenstander" : "⚔ Nog een keer", onclick: () => gevecht() }),
    el("button", { textContent: "Naar het kamp", onclick: () => kamp() })));
}

// ------------------------------------------------------------------ start

toonBeurs();
const q = new URLSearchParams(location.search);
if (DEMO) { save = vulAan({ tegen: +(q.get("demo") || 0), goud: 400, ch: { ...nieuwKarakter(), naam: "Sjoerd" } }); q.has("kamp") ? kamp() : gevecht(); }
else titel();
