// Het kamp van een gebied: smid, kleermaker en training. Elk gebied heeft zijn eigen kamp
// (gebied.kamp: achtergrond, plek van de bordjes, naam). Houten bordjes in beeld; de winkel eronder.
import { el, esc, tween, app } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save, bewaar } from "../kern/opslag.js";
import { podium, figuur, startLoop, naarPose, lookSpeler, wisselLook, GROND } from "../kern/podium.js";
import { PATTERNS } from "../spel/figuur.js";
import { WAPENS } from "../spel/regels.js";
import { ITEMS, ITEM, SLOTS, VERF, TRAINING, trainPrijs, vechtwaarden } from "../spel/winkel.js";
import { GEBIED, kampVan } from "../data/gebieden.js";
import { vrijTegen } from "../data/vrijspel.js";
import * as S from "../kern/geluid.js";

const STATNAAM = { hp: "Leven", sta: "Uithouding", kracht: "Kracht", beh: "Behendigheid", pantser: "Pantser", charisma: "Charisma" };
const bonusTekst = (b = {}) => Object.entries(b).map(([k, v]) => `${v > 0 ? "+" : "−"}${Math.abs(v)} ${STATNAAM[k].toLowerCase()}`).join(" · ");
const BLOKTEKST = (b) => `blokt ${Math.round((1 - b) * 100)}%`;

registreer("kamp", (id = null) => {
  const G = GEBIED[id && GEBIED[id]?.kamp && GEBIED[id].open(save) ? id : kampVan(save)], K = G.kamp;
  save.plek = G.id;
  const { wrap, stage } = podium(K.bg);
  S.sfeer(K.sfeer);
  const f = figuur(stage, lookSpeler(), K.x, 28);
  startLoop(() => [f]);
  let pas = null;            // item dat je aan het passen bent (nog niet gekocht/aan)
  let winkel = null, tab = null;
  const herbouw = () => { wisselLook(f, lookSpeler(save, pas ? { ...save.aan, [pas.slot]: pas.id } : save.aan)); };

  // houten bordjes in het kamp
  const bord = (tekst, x, y, doel) => { const b = el("button", { className: "bord", textContent: tekst, onclick: () => kies(doel) }); b.style.left = `${x}px`; b.style.top = `${y}px`; stage.append(b); return b; };
  const borden = { smid: bord("SMID", ...K.borden.smid, "smid"), training: bord("TRAINING", ...K.borden.training, "training"), kleermaker: bord("KLEERMAKER", ...K.borden.kleermaker, "kleermaker"), kaart: bord("KAART →", 560, 318, "kaart") };
  borden.kaart.onclick = () => ga("reis");
  const naam = el("div", { className: "kampnaam", textContent: K.naam(save) });
  stage.append(naam);
  const fxK = (tekst, kleur) => { const e = el("div", { className: `fx ${kleur}`, textContent: tekst }); e.style.left = `${f.x}px`; e.style.top = `${GROND - 190}px`; stage.append(e); setTimeout(() => e.remove(), 950); };

  const info = el("div", { className: "kaartk" }), paneel = el("div", { className: "panel winkel" });
  app().replaceChildren(wrap, el("div", { className: "kampgrid" }, info, paneel));

  function kies(doel) {
    winkel = doel; tab = SLOTS[doel]?.[0][0] ?? null; pas = null; herbouw(); teken();
    paneel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  // statistieken, met wat er verandert als je het gepaste item aantrekt
  function tekenInfo() {
    const n = G.volgende(save), volgende = n != null ? G.tegen(save, n) : null, vrij = G.vrijOpen(save) ? vrijTegen(save, G) : null;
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
      ${volgende ? `<button class="hoofd grootknop" id="verhaal">⚔ ${volgende.baas ? "Baas" : "Verhaal"}: ${esc(volgende.naam)}</button>` : ""}
      ${vrij ? `<button class="${volgende ? "" : "hoofd "}grootknop" id="vrij">♾ Vrij spel <small>${esc(vrij.naam)} · ${vrij.beloning}</small></button>` : ""}
      <div class="row"><button id="kaart">🗺 Kaart</button><button id="spiegel">Uiterlijk</button><button id="meer">☰ Meer</button></div>`;
    info.querySelector("#verhaal")?.addEventListener("click", () => ga("gevecht", G.id, n));
    info.querySelector("#vrij")?.addEventListener("click", () => ga("gevecht", G.id, "vrij"));
    info.querySelector("#kaart").onclick = () => ga("reis");
    info.querySelector("#spiegel").onclick = () => ga("maker");
    info.querySelector("#meer").onclick = () => ga("meer", "kamp");
  }
  function teken() {
    for (const [k, b] of Object.entries(borden)) b.classList.toggle("on", k === winkel);
    tekenInfo();
    if (!winkel) {
      paneel.replaceChildren(el("div", { className: "welkom" },
        el("b", { textContent: K.kop }),
        el("p", { textContent: "Hier geef je je sestertii uit. Bij de smid koop je wapens, schilden, pantser en helmen. De kleermaker heeft kleding, mantels en sieraden, en verft alles in jouw kleuren. Bij de training word je sterker. Daarna verder met het verhaal, of vrij spelen om geld te verdienen." }),
        el("div", { className: "row" }, el("button", { textContent: "🗺 Kaart", onclick: () => ga("reis") }), ...[["smid", "Smid"], ["kleermaker", "Kleermaker"], ["training", "Training"]].map(([d, t]) => el("button", { textContent: t, onclick: () => kies(d) })))));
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
});
