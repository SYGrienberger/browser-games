// Arena van Noviomagus: titelscherm, karaktermaker en gevechten.
import "./style.css";
import { SKINS, LENGTE, BUIK, SCHOUDERS, HAIRCOLORS, LAYERS, POSES, buildFigure, applyPose, blendPose, walkPose, makeRenderer, cm } from "./figuur.js";
import { maakStrijder, maakGevecht, doe, kiesActie, opties, AANVALLEN, WAPENS } from "./gevecht.js";
import { TEGENSTANDERS, tegenstander } from "./tegenstanders.js";
import { ITEMS, ITEM, SLOTS, VERF, TRAINING, trainPrijs, vulAan, uitrustingLook, vechtwaarden } from "./winkel.js";
import { PATTERNS } from "./figuur.js";
import { PROLOOG, BOS, BAAS, WOUD, woudTegen, RONSELAAR } from "./verhaal.js";
import { maakHud } from "./hud.js";
import * as S from "./geluid.js";
import { PLEKKEN, paden, route } from "./kaart.js";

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
let save = (() => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.ch) { s.verhaal ??= "klaar"; s.woud ??= s.verhaal === "klaar" ? WOUD.length : 1; } return s?.ch ? vulAan(s) : null; } catch { return null; } })();
function bewaar() { if (DEMO) return; save.t = Date.now(); localStorage.setItem(KEY, JSON.stringify(save)); window.GGAccount?.changed(); toonBeurs(); }
function toonBeurs() { document.getElementById("beurs").textContent = save?.ch ? `${save.goud} sestertii · ${save.winst} gewonnen` : ""; }
const startAccount = () => window.GGAccount?.init({
  game: "arena", badge: false,
  snapshot: () => save ?? {},
  merge: (srv) => {
    if (srv?.ch && (!save?.ch || (srv.t ?? 0) > (save.t ?? 0))) { srv.verhaal ??= "klaar"; srv.woud ??= srv.verhaal === "klaar" ? WOUD.length : 1; save = vulAan(srv); localStorage.setItem(KEY, JSON.stringify(save)); toonBeurs(); if (scherm === "titel") titel(); if (scherm === "kamp") kamp(); }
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
  wrap.append(stage, S.geluidKnop());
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

// Verteller: tekst onderin beeld die letter voor letter verschijnt. Tik, spatie of enter
// maakt de regel af of gaat door; anders gaat hij na een tijdje vanzelf verder.
function verteller(stage, wrap) {
  const tekst = el("span"), pijl = el("i");
  const box = el("div", { className: "verteller" }, tekst, pijl);
  stage.append(box);
  let verder = null;
  const tik = () => verder?.();
  wrap.addEventListener("click", tik);
  const toets = (e) => { if ((e.key === " " || e.key === "Enter") && verder) { e.preventDefault(); tik(); } };
  addEventListener("keydown", toets);
  const V = {
    vlug: false,
    async zeg(r) {
      if (V.vlug || !box.isConnected) return;
      box.classList.add("aan"); box.classList.toggle("stem2", r.startsWith('"')); pijl.style.visibility = "hidden";
      let af = false; verder = () => (af = true);
      const stem = S.zeg(r);
      for (let i = 1; i <= r.length && !af && !V.vlug; i++) { tekst.textContent = r.slice(0, i); await wait(r[i - 1] === "…" || r[i - 1] === "." ? 160 : 34); }
      tekst.textContent = r; pijl.style.visibility = "";
      if (!V.vlug) {
        // wacht op de stem (als die er is), anders een leestijd; tikken gaat altijd meteen door
        await new Promise((res) => {
          let t; const door = () => { clearTimeout(t); res(); };
          verder = door; V.sneller = door;
          t = setTimeout(() => { if (!S.praat()) door(); }, 1500 + r.length * 45);
          stem.then((ja) => { if (ja) { clearTimeout(t); t = setTimeout(door, 450); } });
        });
      }
      S.stil();
      verder = null;
    },
    weg() { box.classList.remove("aan"); },
    stop() { wrap.removeEventListener("click", tik); removeEventListener("keydown", toets); },
    slaOver() { V.vlug = true; S.stil(); V.sneller?.(); },
  };
  return V;
}

// ------------------------------------------------------------------ proloog: wakker worden in het bos

async function proloog() {
  scherm = "proloog";
  cancelAnimationFrame(loop);
  const { wrap, stage } = podium("/bg/bos2.webp");
  S.sfeer("bos");
  const bg = stage.querySelector("img.bg");
  const lid = [el("div", { className: "ooglid boven" }), el("div", { className: "ooglid onder" })];
  const zwart = el("div", { className: "zwart" });
  stage.append(...lid, zwart);
  const V = verteller(stage, wrap);
  app.replaceChildren(wrap, el("div", { className: "menu" }, el("button", { textContent: "Overslaan ⏭", onclick: () => V.slaOver() })));
  const doorgaan = () => scherm === "proloog" && !V.vlug;
  const ogen = (open, ms) => { const van = lid.open ?? 0; return tween(ms, (t) => { lid.open = van + (open - van) * ease(t); lid[0].style.transform = `translateY(${-lid.open * 100}%)`; lid[1].style.transform = `translateY(${lid.open * 100}%)`; }); };
  for (const r of PROLOOG.donker) { if (doorgaan()) await V.zeg(r); }
  if (doorgaan()) {
    V.weg();
    bg.style.filter = "blur(4px) brightness(0.55)"; zwart.style.opacity = 0;
    await wait(600);
    await ogen(0.25, 700); await ogen(0, 350); await wait(300);
    await ogen(0.5, 600); await ogen(0.1, 250);
    bg.style.filter = "blur(1px) brightness(0.85)";
    await ogen(1, 900);
    bg.style.filter = "";
  }
  for (const r of PROLOOG.wakker) { if (doorgaan()) { await V.zeg(r); if (r.startsWith("…")) await wait(700); } }
  V.stop();
  if (scherm === "proloog") maker({ proloog: true });
}

// ------------------------------------------------------------------ titelscherm

function titel() {
  scherm = "titel";
  const { wrap, stage } = podium("/bg/arena2.webp");
  S.sfeer("arena");
  stage.append(el("div", { className: "titel", innerHTML: "ARENA<small>VAN NOVIOMAGUS</small>" }), el("div", { className: "sub", textContent: "Een Batavier vecht zich een naam bij elkaar" }));
  const menu = el("div", { className: "menu" });
  let figs = [];
  if (save?.ch) {
    const f = figuur(stage, lookSpeler(), 200, 35); figs = [f];
    const t = volgendeTegen();
    stage.append(el("div", { className: "kaart", innerHTML: `<b>${esc(save.ch.naam)}</b>Overwinningen: ${save.winst}<br>Verloren: ${save.verlies}<br>Sestertii: ${save.goud}<br><br>Volgende tegenstander:<br><span style="color:#e8b830">${esc(t.naam)}</span>` }));
    if (save.verhaal !== "klaar") menu.append(el("button", { className: "hoofd", textContent: "Verder met het verhaal", onclick: () => gevecht({ proloog: true }) }), el("button", { textContent: "Opnieuw beginnen", onclick: () => proloog() }));
    else menu.append(el("button", { className: "hoofd", textContent: "Naar het kamp", onclick: () => kamp() }), el("button", { textContent: "⚔ Meteen ten strijde", onclick: () => volgendGevecht() }));
  } else {
    const f = figuur(stage, lookTegen(TEGENSTANDERS[2]), 470, -35); figs = [f];
    menu.append(el("button", { className: "hoofd", textContent: "Nieuw verhaal", onclick: () => proloog() }));
  }
  app.replaceChildren(wrap, menu);
  startLoop(() => figs);
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ------------------------------------------------------------------ karaktermaker

function maker(opts = {}) {
  scherm = "maker";
  const P = !!opts.proloog;
  cancelAnimationFrame(loop);
  const ch = structuredClone(save?.ch ?? nieuwKarakter());
  const MR = makeRenderer(200, 174, 2.3, 1.02);
  let yaw = 25, spin = true, drag = null, kleding = !P, rig;
  const canvas = el("canvas"), bord = el("div", { className: "naambord" });
  const preview = el("div", { className: P ? "preview bos" : "preview" }, bord, el("div", { className: "shadow" }), canvas);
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
    panel.replaceChildren(P ? el("p", { className: "spiegel", textContent: PROLOOG.spiegel }) : null, sec("Naam", naam), tabs, ...inhoud,
      el("div", { className: "row" },
        el("button", { className: "hoofd", textContent: P ? "Dit ben ik" : "Klaar ⚔", onclick: klaar }),
        el("button", { textContent: "🎲 Willekeurig", onclick: () => { const n = ch.naam; Object.assign(ch, nieuwKarakter(), { naam: n, huid: rnd(10), lengte: rnd(3), buik: rnd(3), schouders: rnd(3), kapsel: kapsels[rnd(10)].id, haarkleur: rnd(HAIRCOLORS.length), baard: baarden[rnd(baarden.length)].id }); teken(); } }),
        P ? null : el("button", { textContent: kleding ? "Zonder kleding" : "Met uitrusting", onclick: () => { kleding = !kleding; teken(); } }),
        save?.ch && !P ? el("button", { textContent: "Annuleren", onclick: () => kamp() }) : null));
    bouw();
  }
  function klaar() {
    if (!ch.naam) ch.naam = NAMEN[rnd(NAMEN.length)];
    save = vulAan({ ...save, ch });
    if (P) { save.verhaal = "bos"; bewaar(); return gevecht({ proloog: true }); }
    bewaar(); kamp();
  }
  teken();
  app.replaceChildren(el("div", { className: "maker" }, preview, panel));
  const tick = () => { if (scherm !== "maker") return; if (spin && drag === null) yaw += 0.8; MR.draw(rig.root, canvas, yaw); loop = requestAnimationFrame(tick); };
  tick();
}
const rnd = (n) => Math.floor(Math.random() * n);
const arenaOpen = () => (save.woud ?? 1) >= WOUD.length;
const volgendGevecht = () => (arenaOpen() ? gevecht() : gevecht({ woud: save.woud }));
const volgendeTegen = () => (arenaOpen() ? tegenstander(save.tegen) : woudTegen(save.woud, save, uitrustingLook));

// ------------------------------------------------------------------ kamp: smid, kleermaker, training

const STATNAAM = { hp: "Leven", sta: "Uithouding", kracht: "Kracht", beh: "Behendigheid", pantser: "Pantser", charisma: "Charisma" };
const bonusTekst = (b = {}) => Object.entries(b).map(([k, v]) => `${v > 0 ? "+" : "−"}${Math.abs(v)} ${STATNAAM[k].toLowerCase()}`).join(" · ");
const BLOKTEKST = (b) => `blokt ${Math.round((1 - b) * 100)}%`;

function kamp(open = null) {
  if (open === "kaart") return reis();
  scherm = "kamp"; save.plek = "kamp";
  const { wrap, stage } = podium("/bg/kamp1.webp");
  S.sfeer("bos");
  const f = figuur(stage, lookSpeler(), 262, 28);
  startLoop(() => [f]);
  let pas = null;            // item dat je aan het passen bent (nog niet gekocht/aan)
  let winkel = open, tab = null;
  const herbouw = () => { f.rig = buildFigure(lookSpeler(save, pas ? { ...save.aan, [pas.slot]: pas.id } : save.aan)); };

  // houten bordjes in het kamp
  const bord = (tekst, x, y, doel) => { const b = el("button", { className: "bord", textContent: tekst, onclick: () => kies(doel) }); b.style.left = `${x}px`; b.style.top = `${y}px`; stage.append(b); return b; };
  const borden = { smid: bord("SMID", 118, 176, "smid"), training: bord("TRAINING", 330, 212, "training"), kleermaker: bord("KLEERMAKER", 504, 176, "kleermaker"), kaart: bord("OP PAD →", 548, 318, "kaart") };
  borden.kaart.onclick = () => reis();
  const naam = el("div", { className: "kampnaam", textContent: `KAMP VAN ${save.ch.naam.toUpperCase()}` });
  stage.append(naam);
  const fxK = (tekst, kleur) => { const e = el("div", { className: `fx ${kleur}`, textContent: tekst }); e.style.left = `${f.x}px`; e.style.top = `${GROND - 190}px`; stage.append(e); setTimeout(() => e.remove(), 950); };

  const info = el("div", { className: "kaartk" }), paneel = el("div", { className: "panel winkel" });
  app.replaceChildren(wrap, el("div", { className: "kampgrid" }, info, paneel));

  function kies(doel) {
    winkel = doel; tab = SLOTS[doel]?.[0][0] ?? null; pas = null; herbouw(); teken();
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
      <button class="hoofd grootknop" id="naarArena">⚔ Op pad</button>
      <div class="volgende">${arenaOpen() ? "De arena" : "Het woud"}: ${esc(volgendeTegen().naam)}</div>
      <button id="spiegel">Uiterlijk aanpassen</button>`;
    info.querySelector("#naarArena").onclick = () => reis();
    info.querySelector("#spiegel").onclick = () => maker();
  }
  function teken() {
    for (const [k, b] of Object.entries(borden)) b.classList.toggle("on", k === winkel);
    tekenInfo();
    if (!winkel) {
      paneel.replaceChildren(el("div", { className: "welkom" },
        el("b", { textContent: "WELKOM IN HET KAMP" }),
        el("p", { textContent: "Hier geef je je sestertii uit. Bij de smid koop je wapens, schilden, pantser en helmen. De kleermaker heeft kleding, mantels en sieraden, en verft alles in jouw kleuren. Bij de training word je sterker. Klaar? Ga op pad." }),
        el("div", { className: "row" }, el("button", { textContent: "Op pad", onclick: () => reis() }), ...[["smid", "Smid"], ["kleermaker", "Kleermaker"], ["training", "Training"]].map(([d, t]) => el("button", { textContent: t, onclick: () => kies(d) })))));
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
    herbouw(); teken(); fxK(`−${it.prijs} sestertii`, "geel"); S.speel("munten");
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
    save.goud -= prijs; save.training[t.id] = (save.training[t.id] ?? 0) + 1; bewaar(); teken(); S.speel("munten", { vol: 0.7 });
    const oefening = { kracht: ["stoot_aan", "stoot"], beh: ["verdedig", "stoot"], hp: ["borst", "staan"], sta: ["uitpuffen", "staan"], charisma: ["juich", "borst"] }[t.id];
    for (let i = 0; i < 2; i++) { await naarPose(f, oefening[0], 200); S.speel("zwaai", { vol: 0.4 }); await naarPose(f, oefening[1], 160); }
    fxK(`+${t.per} ${t.naam.toUpperCase()}`, "groen");
    await naarPose(f, "staan", 280);
    bezig = false;
  }
  teken();
}


// ------------------------------------------------------------------ de reiskaart

// Germania Inferior met alle gebieden. Je figuurtje loopt over de stippelpaden; tik op een plek
// om erheen te reizen. Gebied 1 is het woud, gebied 2 Noviomagus met de arena; de rest komt later.
function reis(doel = null) {
  scherm = "kaart";
  cancelAnimationFrame(loop);
  S.sfeer("bos");
  const { wrap, stage } = podium("/bg/kaart.webp");
  stage.classList.add("reis");
  const plek = () => (PLEKKEN[save.plek] ? save.plek : "kamp");
  const open = (id) => id === "kamp" || id === "woud" || (id === "noviomagus" && arenaOpen());
  const klaar = (id) => (id === "woud" && arenaOpen());

  // stippelpaden
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "paden"); svg.setAttribute("viewBox", "0 0 640 360");
  for (const p of paden()) {
    const l = document.createElementNS(NS, "polyline");
    l.setAttribute("points", p.punten.map((q) => q.join(",")).join(" "));
    l.setAttribute("class", open(p.a) && open(p.b) ? "pad" : "pad dicht");
    svg.append(l);
  }
  stage.append(svg);

  // spelden met naambordjes
  const spelden = {};
  for (const [id, P] of Object.entries(PLEKKEN)) {
    const s = el("button", { className: `speld ${id === "kamp" ? "thuis" : open(id) ? (klaar(id) ? "klaar" : "open") : "dicht"}`, title: P.naam, onclick: (e) => { e.stopPropagation(); ga(id); } },
      el("span", { className: "kop", textContent: id === "kamp" ? "⛺" : open(id) ? (klaar(id) ? "✓" : P.gebied) : "🔒" }));
    s.style.left = `${P.x}px`; s.style.top = `${P.y}px`;
    const n = el("div", { className: `plaats ${P.label}`, textContent: P.gebied ? `${P.gebied} · ${P.naam}` : P.naam });
    n.style.left = `${P.x}px`; n.style.top = `${P.y}px`;
    stage.append(n, s); spelden[id] = s;
  }

  // jij: een rond portretje dat over de paden loopt
  const ik = el("div", { className: "ik" }), gezicht = el("canvas");
  ik.append(gezicht);
  const rig = buildFigure(lookSpeler());
  portret(gezicht, { rig, look: lookSpeler() }, 20);
  const zet = (x, y) => { ik.style.left = `${x}px`; ik.style.top = `${y}px`; };
  zet(PLEKKEN[plek()].x, PLEKKEN[plek()].y);
  stage.append(ik);

  stage.append(el("div", { className: "kaarttitel", innerHTML: "GERMANIA INFERIOR<small>het jaar 70</small>" }),
    el("div", { className: "kaartgeld", textContent: `${save.goud}` }),
    el("button", { className: "kaartkamp", textContent: "⛺ Kamp", onclick: (e) => { e.stopPropagation(); ga("kamp"); } }));
  const paneel = el("div", { className: "reispaneel" });
  stage.append(paneel);
  stage.addEventListener("click", () => paneel.classList.remove("aan"));
  paneel.addEventListener("click", (e) => e.stopPropagation());
  app.replaceChildren(wrap);

  let bezig = false;
  async function ga(id) {
    if (bezig || scherm !== "kaart") return;
    if (!open(id) || id === plek()) return toon(id);
    bezig = true; paneel.classList.remove("aan");
    const pts = route(plek(), id);
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], ms = Math.hypot(x1 - x0, y1 - y0) * 9;
      ik.classList.toggle("links", x1 < x0);
      await tween(ms, (t) => zet(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t));
      if (scherm !== "kaart") return;
    }
    save.plek = id; bewaar(); bezig = false;
    toon(id);
  }

  const knop = (tekst, f, hoofd = true) => el("button", { className: hoofd ? "hoofd" : "", textContent: tekst, onclick: f });
  function toon(id) {
    const P = PLEKKEN[id];
    const plaatje = el("div", { className: "plaatje" });
    plaatje.style.backgroundPosition = `${-(P.x * 2 - 40)}px ${-(P.y * 2 - 40)}px`;
    let inhoud;
    if (id === "kamp") inhoud = [el("p", { textContent: P.tekst }), el("div", { className: "row" }, knop("⛺ Het kamp in", () => kamp()))];
    else if (id === "woud") inhoud = [el("p", { textContent: P.tekst }), ...WOUD.map((_, n) => {
      const t = woudTegen(n, save, uitrustingLook), gehad = n < save.woud, nu = n === save.woud;
      return el("div", { className: `stap${gehad ? " gehad" : ""}${nu ? " nu" : ""}${t.baas ? " baas" : ""}` },
        el("span", { className: "nr", textContent: gehad ? "✓" : t.baas ? "☠" : String(n + 1) }),
        el("span", { className: "inaam", textContent: gehad || nu ? t.naam : t.baas ? "De baas van het woud" : "???" }),
        nu ? knop(t.baas ? "⚔ Baas" : "⚔ Vecht", () => gevecht({ woud: n })) : gehad && n > 0 ? knop(`+${Math.round(t.beloning / 2)}`, () => gevecht({ woud: n }), false) : null);
    })];
    else if (id === "noviomagus") {
      const t = tegenstander(save.tegen);
      inhoud = arenaOpen()
        ? [el("p", { textContent: P.tekst }), el("div", { className: "stap nu" }, el("span", { className: "nr", textContent: "⚔" }), el("span", { className: "inaam", textContent: `${t.naam} · ${t.beloning} sestertii` })),
          el("div", { className: "row" }, knop("⚔ De arena in", () => gevecht()))]
        : [el("p", { textContent: P.tekst }), el("p", { className: "slot", textContent: "🔒 Versla eerst de baas van het woud." })];
    } else inhoud = [el("p", { textContent: P.tekst }), el("p", { className: "slot", textContent: "🔒 Nog niet ontdekt. Dit gebied komt later." })];
    paneel.replaceChildren(el("button", { className: "sluit", textContent: "✕", onclick: () => paneel.classList.remove("aan") }),
      plaatje, el("div", { className: "info" }, el("b", { textContent: P.gebied ? `GEBIED ${P.gebied} · ${P.naam.toUpperCase()}` : P.naam.toUpperCase() }), ...inhoud));
    paneel.classList.toggle("rechts", P.x < 320);
    paneel.classList.add("aan");
  }
  if (doel) ga(doel); else toon(plek());
}

// ------------------------------------------------------------------ gevecht

// Portretje van het hoofd voor de houten HUD (een kleine renderer per lichaamslengte).
const PORTRET = {};
function portret(canvas, f, yaw) {
  const h = LENGTE[f.look.ch?.lengte ?? 1]?.height ?? 1;
  const r = (PORTRET[h] ??= makeRenderer(44, 44, 0.5, 1.6 * h));
  applyPose(f.rig, POSES.staan); r.draw(f.rig.root, canvas, yaw);
}

// vak → x op het podium; elke strijder staat een stukje terug in zijn vak, zodat ze elkaar niet overlappen
const vakX = (v, w = "a") => 64 + v * 64 + (w === "a" ? -14 : 14);
const ROEP = ["Kom maar op!", "Voor de Bataven!", "Is dat alles, Romein?", "Hoor ze juichen!", "Noviomagus kijkt mee!"];

async function gevecht(opts = {}) {
  scherm = "gevecht";
  const P = !!opts.proloog;                  // het eerste gevecht: naakt, met blote vuisten
  const W = P ? 0 : opts.woud;               // nummer in het woud (gebied 1); niets = de arena
  const BOSG = W !== undefined;
  const T = BOSG ? woudTegen(W, save, uitrustingLook) : tegenstander(save.tegen);
  if (!P) save.plek = BOSG ? "woud" : "noviomagus";
  const g = maakGevecht(
    maakStrijder({ naam: save.ch.naam, kant: "a", ...vechtwaarden(save, P ? {} : save.aan), x: P ? 2 : 1 }),
    maakStrijder({ naam: T.naam, kant: "b", wapen: T.uitrusting.wapen.id, ...T.stats, x: P ? 6 : 7 }));
  const { wrap, stage } = podium(!BOSG ? "/bg/arena1.webp" : W === 2 ? "/bg/bos2.webp" : "/bg/bos1.webp");
  const F = { a: figuur(stage, P ? lookVan(save.ch, {}) : lookSpeler(), -60, 62), b: figuur(stage, lookTegen(T), 700, -62) };
  const figs = [F.a, F.b];
  startLoop(() => figs);
  const V = BOSG ? verteller(stage, wrap) : null;
  S.sfeer(BOSG ? "bos" : "arena");
  S.vooraf(["zwaai", "vuist", "snee", "blok", "auw", "grom", "ko", "ritsel", "juich", "boe", "ooh", "winst", "verlies"]);

  // HUD: houten borden in het woud, vaandels in de arena
  let wachten = null;
  const H = maakHud(stage, { thema: BOSG ? "hout" : "vaandel", publiekNaam: BOSG ? "???" : "PUBLIEK", kies: (a) => wachten?.(a) });
  const ticker = el("div", { className: "ticker" }), banner = el("div", { className: "banner" }), groot = el("div", { className: "groot" });
  const menu = el("div", { className: "stagemenu" }), overslaan = el("button", { className: "overslaan", textContent: "Overslaan ⏭", onclick: () => V?.slaOver() });
  stage.append(ticker, banner, groot, menu);
  const hudBij = () => H.bij(g);
  const portretten = () => { if (BOSG) { portret(H.portret("a"), F.a, 28); portret(H.portret("b"), F.b, -28); } };
  portretten();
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
      const v = el("div", { className: "vonk" }); v.style.background = (BOSG ? ["#5f8f3a", "#8ab04a", "#a8742a", "#c9a040"] : ["#e8b830", "#e4dcc6", "#b8323a", "#5fbf5a"])[i % 4]; stage.append(v);
      const x = 30 + Math.random() * 580, y0 = 40 + Math.random() * 40, dx = (Math.random() - 0.5) * 30;
      tween(1200 + Math.random() * 800, (t) => { v.style.left = `${x + dx * t + Math.sin(t * 9 + i) * 4}px`; v.style.top = `${y0 + t * 190}px`; v.style.opacity = t > 0.8 ? (1 - t) * 5 : 1; }).then(() => v.remove());
    }
  }
  const schud = () => { stage.classList.remove("schud"); void stage.offsetWidth; stage.classList.add("schud"); };
  const rustPose = (w) => (g[w].verdedigt ? "verdedig" : g[w].sta < g[w].maxSta * 0.2 ? "uitpuffen" : "staan");

  // knoppen (op het podium, zie hud.js)
  app.replaceChildren(wrap);
  const knoppen = (aan) => H.knoppen(aan, opties(g, "a"));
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
        S.speel(BOSG ? "ritsel" : "ooh", { vol: BOSG ? 0.5 : 0.6 });
        await naarPose(f, Math.random() < 0.5 ? "juich" : "borst", 260);
        for (let i = 0; i < 2; i++) { await tween(160, (t) => { f.dy = Math.sin(t * Math.PI) * 0.07; }); }
        await wait(200); await naarPose(f, rustPose(e.wie), 260);
      }
      else if (e.type === "rust") { const f = F[e.wie]; await naarPose(f, "uitpuffen", 300); fx(f.x, GROND - 170, `+${e.erbij} ⚡`, "groen"); await wait(350); await naarPose(f, rustPose(e.wie), 300); }
      else if (e.type === "publiek") { publiekGeluid(e); roep(BOSG ? BOS.struiken[rnd(BOS.struiken.length)] : e.tekst); if (Math.abs(e.delta) >= 10 || e.tekst.includes("Kritieke")) confetti(Math.min(60, 10 + Math.abs(e.delta) * 2)); }
      else if (e.type === "ko") await ko(e);
      hudBij();
    }
  }
  // het publiek (of in het woud: iets in de struiken) reageert
  function publiekGeluid(e) {
    if (BOSG) { if (Math.random() < 0.5) S.speel("ritsel", { vol: 0.45 }); return; }
    const sterk = Math.min(1, 0.35 + Math.abs(e.delta) / 25);
    if (e.tekst.includes("Kritieke") || e.delta > 0) S.speel("juich", { vol: sterk });
    else if (e.delta < 0) S.speel(Math.random() < 0.5 ? "boe" : "ooh", { vol: sterk * 0.8 });
  }
  async function aanval(e) {
    const f = F[e.wie], d = F[e.wie === "a" ? "b" : "a"], dir = e.wie === "a" ? 1 : -1;
    const snel = { snel: 0.6, normaal: 1, zwaar: 1.6 }[e.soort];
    const [aan, slag] = e.wapen === "slag" ? ["klap", "slag"] : ["stoot_aan", "stoot"];
    f.canvas.style.zIndex = 3; d.canvas.style.zIndex = 2;
    const x0 = f.x;
    await naarPose(f, aan, 230 * snel);
    if (e.soort === "zwaar") await wait(120);
    S.speel("zwaai", { vol: 0.5, toon: 1.25 / snel ** 0.4 });
    const lunge = 26 + (e.soort === "zwaar" ? 10 : 0);
    await tween(110 * Math.sqrt(snel), (t) => { f.pose = blendPose(POSES[aan], POSES[slag], ease(t)); f.x = x0 + dir * lunge * t; });
    const hx = d.x - dir * 14, hy = GROND - 120;
    if (e.raak && !e.geblokt) {
      d.flits = 1; tween(260, (t) => { d.flits = 1 - t; });
      const vuist = g[e.wie].wapen === "geen";
      S.speel(vuist ? "vuist" : "snee", { vol: e.crit || e.soort === "zwaar" ? 1 : 0.8, toon: e.soort === "zwaar" ? 0.85 : 1 });
      // auw als jij geraakt wordt, een grom als de tegenstander geraakt wordt
      wait(90).then(() => S.speel(e.wie === "b" ? "auw" : "grom", { vol: 0.9, toon: e.wie === "b" ? 1 : 0.9 + Math.random() * 0.25 }));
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
      S.speel("blok", { vol: 0.9 });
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
    if (e.wie === "a") S.speel("auw", { toon: 0.8 });
    await tween(700, (t) => { const b = t < 0.75 ? (t / 0.75) ** 2 : 1 - Math.sin(((t - 0.75) / 0.25) * Math.PI) * 0.06; f.val = b; });
    S.speel("ko");
    if (!BOSG) S.speel(e.winnaar === "a" ? "juich" : "boe", { vol: 1 });
    vonken(f.x - Math.sign(f.yaw) * 40, GROND - 6, ["#d9b46a", "#b8955a"], 16, 1);
    await wait(300);
    await naarPose(w, "juich", 300);
    for (let i = 0; i < 3; i++) await tween(260, (t) => { w.dy = Math.sin(t * Math.PI) * 0.1; });
  }

  // ---- verloop
  hudBij();
  if (P) {
    // wakker in het bos; de kale man komt eraan in jouw kleren
    stage.classList.add("verborgen"); stage.append(overslaan);
    F.a.x = vakX(g.a.x, "a"); F.a.val = 1; F.a.adem = false;
    await wait(500);
    await V.zeg(BOS.opstaan);
    await Promise.all([tween(900, (t) => { F.a.val = 1 - ease(t); }), naarPose(F.a, "uitpuffen", 600)]);
    F.a.adem = true; naarPose(F.a, "staan", 500);
    await Promise.all([V.zeg(BOS.kaleman), loop_(F.b, vakX(g.b.x, "b"), 1800)]);
    F.b.x = vakX(g.b.x, "b");
    await V.zeg(BOS.tuniek); await V.zeg(BOS.sandalen);
    naarPose(F.b, "borst", 300); await V.zeg(BOS.roep); naarPose(F.b, "staan", 300);
    await V.zeg(BOS.vechten);
    V.weg(); stage.classList.remove("verborgen"); overslaan.remove();
    F.a.x = vakX(g.a.x, "a"); F.a.val = 0; F.a.adem = true; F.b.x = vakX(g.b.x, "b"); F.a.pose = structuredClone(POSES.staan); F.b.pose = structuredClone(POSES.staan);
    groot.innerHTML = "VECHT!<small>met je blote vuisten</small>"; confetti(20);
    await wait(1100); groot.innerHTML = "";
  } else if (BOSG) {
    // een nieuwe tegenstander in het woud, met een stukje verhaal
    stage.classList.add("verborgen"); stage.append(overslaan);
    const binnen = Promise.all([loop_(F.a, vakX(g.a.x, "a"), 1300), wait(900).then(() => loop_(F.b, vakX(g.b.x, "b"), 1500))]);
    for (const r of T.intro) await V.zeg(r);
    await binnen; F.a.x = vakX(g.a.x, "a"); F.b.x = vakX(g.b.x, "b");
    V.weg(); stage.classList.remove("verborgen"); overslaan.remove();
    groot.innerHTML = `${T.baas ? "DE BAAS VAN HET WOUD" : "VECHT!"}<small>${esc(T.naam)} · ${esc(T.titel)}</small>`;
    groot.style.fontSize = T.baas ? "16px" : ""; confetti(20);
    await wait(1400); groot.innerHTML = ""; groot.style.fontSize = "";
  } else {
    groot.innerHTML = `${esc(save.ch.naam.toUpperCase())}<small>tegen</small>${esc(T.naam.toUpperCase())}<small>${esc(T.titel)}</small>`;
    groot.style.fontSize = "14px";
    await Promise.all([loop_(F.a, vakX(g.a.x, "a"), 1300), loop_(F.b, vakX(g.b.x, "b"), 1300)]);
    await wait(900);
    groot.style.fontSize = ""; groot.innerHTML = "VECHT!"; confetti(30); roep("Het publiek van Noviomagus joelt!");
    await wait(800); groot.innerHTML = "";
  }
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
  wait(900).then(() => S.speel(gewonnen ? "winst" : "verlies", { vol: 0.8 }));
  if (P) return bosEinde(gewonnen);
  if (BOSG) return woudEinde(gewonnen);
  const bonus = Math.max(0, Math.round(g.publiek / 10));
  const buit = gewonnen ? T.beloning + bonus : 5;
  save.goud += buit;
  if (gewonnen) { save.winst++; save.tegen++; } else save.verlies++;
  bewaar();
  groot.innerHTML = gewonnen
    ? `OVERWINNING!<small>+${T.beloning} sestertii${bonus ? ` · +${bonus} van het publiek` : ""}</small>`
    : `VERSLAGEN<small>Het publiek heeft medelijden: +5 sestertii</small>`;
  if (gewonnen) confetti(80);
  menu.replaceChildren(
    el("button", { className: "hoofd", textContent: gewonnen ? "⚔ Volgende tegenstander" : "⚔ Nog een keer", onclick: () => gevecht() }),
    el("button", { textContent: "🗺 Naar de kaart", onclick: () => reis() }),
    el("button", { textContent: "Naar het kamp", onclick: () => kamp() }));

  // Een gevecht in het woud is voorbij. De eerste keer winnen brengt je verder; de baas opent de arena.
  async function woudEinde(gewonnen) {
    const eerste = W === save.woud;
    if (gewonnen && T.baas && eerste) return baasEinde();
    const buit = gewonnen ? (eerste ? T.beloning : Math.round(T.beloning / 2)) : 3;
    save.goud += buit;
    if (gewonnen) { save.winst++; if (eerste) save.woud++; } else save.verlies++;
    bewaar();
    groot.innerHTML = gewonnen ? `OVERWINNING!<small>+${buit} sestertii</small>` : `VERSLAGEN<small>Je kruipt terug naar het kamp: +3 sestertii</small>`;
    if (gewonnen) confetti(50);
    const verder = save.woud < WOUD.length;
    menu.replaceChildren(
      gewonnen && verder ? el("button", { className: "hoofd", textContent: "⚔ Verder het woud in", onclick: () => gevecht({ woud: save.woud }) }) : null,
      !gewonnen ? el("button", { className: "hoofd", textContent: "⚔ Nog een keer", onclick: () => gevecht({ woud: W }) }) : null,
      el("button", { textContent: "🗺 Naar de kaart", onclick: () => reis() }),
      el("button", { textContent: "Naar het kamp", onclick: () => kamp() }));
  }

  // De baas is dood. De toeschouwer in de struiken blijkt een ronselaar: op naar de arena.
  async function baasEinde() {
    V.vlug = false; stage.append(overslaan);
    stage.classList.add("verborgen");
    naarPose(F.a, "staan", 500);
    await V.zeg(BAAS.dood);
    await V.zeg(BAAS.stil);
    const c = figuur(stage, RONSELAAR, 720, -62); figs.push(c);
    await V.zeg(BAAS.applaus);
    const cx = Math.min(560, F.a.x + 150);
    await Promise.all([V.zeg(BAAS.ronselaar), loop_(c, cx, 1700)]);
    c.x = cx;
    naarPose(c, "juich", 300); await V.zeg(BAAS.bod1); naarPose(c, "staan", 300);
    await V.zeg(BAAS.bod2);
    V.stop(); V.weg(); overslaan.remove();
    save.goud += T.beloning; save.winst++; save.woud = WOUD.length; bewaar();
    groot.innerHTML = `HOOFDSTUK II<small>De arena van Noviomagus · +${T.beloning} sestertii</small>`;
    confetti(60);
    menu.replaceChildren(el("button", { className: "hoofd", textContent: "Volg de ronselaar naar Noviomagus", onclick: () => { save.plek = "kamp"; bewaar(); reis("noviomagus"); } }));
  }

  // Na het gevecht in het bos: kleren terug en een ronselaar, of opnieuw wakker worden.
  async function bosEinde(gewonnen) {
    V.vlug = false; stage.append(overslaan);
    stage.classList.add("verborgen");
    if (!gewonnen) {
      await V.zeg(BOS.zwart);
      const zwart = el("div", { className: "zwart" }); zwart.style.opacity = 0; stage.append(zwart);
      await wait(50); zwart.style.opacity = 1; await wait(1300);
      await V.zeg(BOS.opnieuw);
      V.stop(); overslaan.remove();
      menu.replaceChildren(el("button", { className: "hoofd", textContent: "⚔ Nog een keer", onclick: () => gevecht({ proloog: true }) }));
      return;
    }
    const b = F.b; b.adem = true;
    naarPose(F.a, "staan", 500);
    await V.zeg(BOS.vlucht);
    await tween(700, (t) => { b.val = 1 - ease(t); }); b.pose = structuredClone(POSES.staan);
    b.rig = buildFigure(lookTegen({ ...T, uitrusting: {} }));
    vonken(b.x, GROND - 100, ["#3f8f46", "#d9b44a", "#e4dcc6"], 18, 1.2);
    await wait(400);
    b.yaw = 62;
    await Promise.all([V.zeg(BOS.weg), loop_(b, 760, 1300)]);
    F.a.rig = buildFigure(lookSpeler()); F.a.look = lookSpeler();
    vonken(F.a.x, GROND - 100, ["#3f8f46", "#d9b44a", "#fff"], 18, 1.2);
    naarPose(F.a, "juich", 300);
    await V.zeg(BOS.kleren);
    naarPose(F.a, "staan", 400);
    await V.zeg(BOS.kamp);
    await V.zeg(BOS.dreiging);
    V.stop(); V.weg(); overslaan.remove();
    save.goud += T.beloning; save.verhaal = "klaar"; save.woud = Math.max(save.woud ?? 1, 1); bewaar();
    groot.innerHTML = `HOOFDSTUK I<small>Het woud · +${T.beloning} sestertii</small>`;
    menu.replaceChildren(el("button", { className: "hoofd", textContent: "Naar het kamp", onclick: () => kamp() }));
  }
}

// ------------------------------------------------------------------ start

toonBeurs();
const q = new URLSearchParams(location.search);
if (DEMO) {
  const woud = q.has("woud") ? +q.get("woud") : q.has("bos") || q.has("verhaal") ? 1 : WOUD.length;
  save = vulAan({ tegen: +(q.get("demo") || 0), goud: q.has("bos") || q.has("verhaal") ? 0 : 400, verhaal: q.has("bos") ? "bos" : "klaar", woud, ch: { ...nieuwKarakter(), naam: "Sjoerd" } });
  if (q.has("sterk")) save.training = { kracht: 8, hp: 5, beh: 3 };   // om de afloop snel te zien
  q.has("kaart") ? reis() : q.has("verhaal") ? proloog() : q.has("bos") ? gevecht({ proloog: true }) : q.has("woud") && !q.has("kamp") ? gevecht({ woud }) : q.has("kamp") ? kamp() : gevecht();
}
else titel();
