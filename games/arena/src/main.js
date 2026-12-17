// Arena van Noviomagus: titelscherm, karaktermaker en gevechten.
import "./style.css";
import { SKINS, LENGTE, BUIK, SCHOUDERS, HAIRCOLORS, LAYERS, POSES, buildFigure, applyPose, blendPose, walkPose, makeRenderer, cm } from "./figuur.js";
import { maakStrijder, maakGevecht, doe, kiesActie, opties, AANVALLEN, WAPENS } from "./gevecht.js";
import { START, TEGENSTANDERS } from "./tegenstanders.js";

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
let save = (() => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } })();
function bewaar() { if (DEMO) return; save.t = Date.now(); localStorage.setItem(KEY, JSON.stringify(save)); window.GGAccount?.changed(); toonBeurs(); }
function toonBeurs() { document.getElementById("beurs").textContent = save?.ch ? `${save.goud} sestertii · ${save.winst} gewonnen` : ""; }
const startAccount = () => window.GGAccount?.init({
  game: "arena", badge: false,
  snapshot: () => save ?? {},
  merge: (srv) => {
    if (srv?.ch && (!save?.ch || (srv.t ?? 0) > (save.t ?? 0))) { save = srv; localStorage.setItem(KEY, JSON.stringify(save)); toonBeurs(); if (scherm === "titel") titel(); }
    return save ?? srv ?? {};
  },
});
if (window.GGAccount) startAccount(); else addEventListener("ggaccount:ready", startAccount, { once: true });

const nieuwKarakter = () => ({ naam: NAMEN[Math.floor(Math.random() * NAMEN.length)], huid: 2, lengte: 1, buik: 1, schouders: 1, kapsel: "knot", haarkleur: 3, baard: "kort" });
const lookVan = (ch, uitrusting) => ({ ...uitrusting, ch, haar: { id: ch.kapsel, kleur: HAIRCOLORS[ch.haarkleur] }, baard: { id: ch.baard } });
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
    const f = figuur(stage, lookVan(save.ch, START.uitrusting), 200, 35); figs = [f];
    const t = TEGENSTANDERS[save.tegen % TEGENSTANDERS.length];
    stage.append(el("div", { className: "kaart", innerHTML: `<b>${esc(save.ch.naam)}</b>Overwinningen: ${save.winst}<br>Verloren: ${save.verlies}<br>Sestertii: ${save.goud}<br><br>Volgende tegenstander:<br><span style="color:#e8b830">${esc(t.naam)}</span>` }));
    menu.append(el("button", { className: "hoofd", textContent: "⚔ Ten strijde!", onclick: () => gevecht() }), el("button", { textContent: "Strijder aanpassen", onclick: () => maker() }));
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
  const bouw = () => { rig = buildFigure(lookVan(ch, kleding ? START.uitrusting : {})); applyPose(rig, POSES.staan); bord.textContent = (ch.naam || "?").toUpperCase(); };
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
        save?.ch ? el("button", { textContent: "Annuleren", onclick: () => titel() }) : null));
    bouw();
  }
  function klaar() {
    if (!ch.naam) ch.naam = NAMEN[rnd(NAMEN.length)];
    save = { goud: 0, winst: 0, verlies: 0, tegen: 0, ...save, ch };
    bewaar(); titel();
  }
  teken();
  app.replaceChildren(el("div", { className: "maker" }, preview, panel));
  const tick = () => { if (scherm !== "maker") return; if (spin && drag === null) yaw += 0.8; MR.draw(rig.root, canvas, yaw); loop = requestAnimationFrame(tick); };
  tick();
}
const rnd = (n) => Math.floor(Math.random() * n);

// ------------------------------------------------------------------ gevecht

// vak → x op het podium; elke strijder staat een stukje terug in zijn vak, zodat ze elkaar niet overlappen
const vakX = (v, w = "a") => 64 + v * 64 + (w === "a" ? -14 : 14);
const ROEP = ["Kom maar op!", "Voor de Bataven!", "Is dat alles, Romein?", "Hoor ze juichen!", "Noviomagus kijkt mee!"];

async function gevecht() {
  scherm = "gevecht";
  const T = TEGENSTANDERS[save.tegen % TEGENSTANDERS.length];
  const g = maakGevecht(
    maakStrijder({ naam: save.ch.naam, kant: "a", wapen: START.uitrusting.wapen.id, ...START.stats, x: 1 }),
    maakStrijder({ naam: T.naam, kant: "b", wapen: T.uitrusting.wapen.id, ...T.stats, x: 7 }));
  const { wrap, stage } = podium("/bg/arena1.webp");
  const F = { a: figuur(stage, lookVan(save.ch, START.uitrusting), -60, 62), b: figuur(stage, lookTegen(T), 700, -62) };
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
    el("button", { textContent: "Naar het kamp", onclick: () => titel() })));
}

// ------------------------------------------------------------------ start

toonBeurs();
const q = new URLSearchParams(location.search);
if (DEMO) { save = { goud: 0, winst: 0, verlies: 0, tegen: +(q.get("demo") || 0), ch: { ...nieuwKarakter(), naam: "Sjoerd" } }; gevecht(); }
else titel();
