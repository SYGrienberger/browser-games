// Een winkel in het kamp: je loopt naar binnen, de verkoper staat achter de toonbank en zegt
// iets (met stem). Onder het beeld de waren per tabblad, met een plaatje van jou erin en alle
// getallen. Bij de smid kun je ook kapot pantser laten repareren, bij de kleermaakster verven.
// ga("winkel", gebiedId, "smid" | "kleermaker")
import { el, esc, tween, wait, app } from "../kern/dom.js";
import { registreer, ga, bijVertrek } from "../kern/schermen.js";
import { save, bewaar } from "../kern/opslag.js";
import { podium, figuur, startLoop, naarPose, loop_, lookSpeler, wisselLook, plaatje, GROND } from "../kern/podium.js";
import { PATTERNS } from "../spel/figuur.js";
import { WAPENS, PANTSER, bescherming } from "../spel/regels.js";
import { ITEM, TABS, VERF, inWinkel, vechtwaarden, heelAan, duurVan, kapot, reparatiePrijs, repareer } from "../spel/winkel.js";
import { GEBIED } from "../data/gebieden.js";
import { VERKOPERS, WINKELS, regel } from "../data/winkels.js";
import * as S from "../kern/geluid.js";

const STATNAAM = { hp: "leven", sta: "uithouding", kracht: "kracht", beh: "behendigheid", charisma: "charisma" };
const bonusTekst = (b = {}) => Object.entries(b).map(([k, v]) => `${v > 0 ? "+" : "−"}${Math.abs(v)} ${STATNAAM[k]}`).join(" · ");
const pct = (v) => `${Math.round(v * 100)}%`;
const CAT = { speer: "speer", zwaard: "zwaard", knots: "knots", bijl: "bijl", vuist: "vuisten" };

// Een rij met een balkje: label, waarde (0..1 voor de balk) en de tekst erachter.
const balk = (label, v, tekst, uitleg) => el("div", { className: "srij", title: uitleg ?? "" },
  el("span", { textContent: label }), el("i", {}, el("b", { style: `width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%` })), el("em", { textContent: tekst }));

// De getallen van een item (wapen, schild, pantser of kleding).
function stats(it) {
  const rijen = [];
  if (it.slot === "wapen") {
    const W = WAPENS[it.look.id];
    rijen.push(el("div", { className: "skop", textContent: `${W.schade[0]}–${W.schade[1]} schade · ${W.bereik === 2 ? "lang bereik (2 vakken)" : "kort bereik"} · ${CAT[W.cat]}` }),
      balk("Snij", W.snij, pct(W.snij), "Snijdende schade. Pantser houdt snijwerk goed tegen."),
      balk("Stomp", 1 - W.snij, pct(1 - W.snij), "Stompe schade. Gaat beter door pantser heen."),
      balk("Doorboren", W.door, pct(W.door), "Welk deel van het pantser van de ander niet telt."),
      balk("Pantser breken", W.breek / 6, `${W.breek}`, "Hoeveel het pantser van de ander per treffer slijt."),
      balk("Door schild", W.schild / 0.5, pct(W.schild), "Hoeveel van een blok het wapen alsnog doorslaat."),
      balk("Kritiek", W.krit / 0.2, pct(W.krit), "Kans op een kritieke treffer (×1,6)."),
      balk("Verdoven", W.verdoof / 0.2, pct(W.verdoof), "Kans dat de ander een beurt overslaat."));
  } else if (it.slot === "schild") {
    rijen.push(balk("Blokt", 1 - it.blok, pct(1 - it.blok), "Hoeveel schade het tegenhoudt als je verdedigt."));
  } else if (PANTSER[it.look.id]) {
    const P = PANTSER[it.look.id], d = duurVan(save, it.id);
    rijen.push(balk("Bedekking", P.dekking, pct(P.dekking), "Kans dat een treffer erop terechtkomt."),
      balk("Stevigheid", P.stevig / 4, `${P.stevig}`, "Hoeveel schade het tegenhoudt als het geraakt wordt."),
      balk("Zit", P.zit, pct(P.zit), "Hoe goed het blijft zitten: minder slijtage per klap."),
      balk("Duurzaam", save.bezit.includes(it.id) ? d / P.duur : 1, save.bezit.includes(it.id) ? `${Math.ceil(d)}/${P.duur}` : `${P.duur}`, "Hoeveel klappen het kan hebben. Op 0 valt het eraf."));
  }
  const b = bonusTekst(it.bonus);
  if (b) rijen.push(el("div", { className: "ibonus", textContent: b }));
  if (!rijen.length && !it.id.startsWith("geen-")) rijen.push(el("div", { className: "ibonus sier", textContent: "Alleen voor de sier" }));
  return el("div", { className: "istats" }, ...rijen);
}

registreer("winkel", (gebiedId, soort) => {
  const G = GEBIED[gebiedId], W = WINKELS[gebiedId]?.[soort];
  if (!W?.verkoper) return ga("kamp", gebiedId);
  const V = VERKOPERS[W.verkoper];
  const { wrap, stage } = podium(W.bg);
  S.sfeer(G.kamp.sfeer);
  // de verkoper achter de toonbank (kleiner: verder weg), de toonbank er als stukje achtergrond overheen
  const [nx, ny, nk] = W.npc;
  const npc = figuur(stage, V.look, nx, -16, { grond: ny, schaal: nk, schaduw: false });
  const [tx, ty, tb, th] = W.toonbank;
  stage.append(el("div", { className: "toonbank", style: `left:${tx}px;top:${ty}px;width:${tb}px;height:${th}px;background-image:url(${W.bg});background-position:-${tx}px -${ty}px` }));
  const ik = figuur(stage, lookSpeler(), -40, 40);
  ik.canvas.style.zIndex = 3;
  startLoop(() => [npc, ik]);
  const ballon = el("div", { className: "ballon" }), naam = el("div", { className: "winkelnaam", innerHTML: `${esc(W.titel)}<small>${esc(V.naam)}</small>` });
  ballon.style.left = `${Math.min(480, Math.max(160, nx))}px`; ballon.style.top = `${Math.max(70, ny - 180 * nk)}px`;
  const weg = el("button", { className: "bord", textContent: "← NAAR HET KAMP", onclick: () => vertrek() }); weg.style.left = "78px"; weg.style.top = "330px";
  stage.append(ballon, naam, weg);

  // wat de verkoper zegt: een ballon en de stem
  let ballonT, vorigePose = null;
  async function zeg(soortRegel) {
    const t = regel(W.verkoper, soortRegel);
    ballon.textContent = t; ballon.classList.add("aan"); clearTimeout(ballonT);
    const pose = { welkom: "borst", niks: "uitpuffen", gekocht: "juich", duur: "verdedig", dag: "juich" }[soortRegel];
    if (vorigePose !== pose) { vorigePose = pose; naarPose(npc, pose, 300).then(() => wait(900)).then(() => { naarPose(npc, "staan", 400); vorigePose = null; }); }
    const klaar = S.zeg(t);
    ballonT = setTimeout(() => ballon.classList.remove("aan"), 2200 + t.length * 45);
    klaar.then((ja) => { if (ja) { clearTimeout(ballonT); ballonT = setTimeout(() => ballon.classList.remove("aan"), 900); } });
    return klaar;
  }
  bijVertrek(() => clearTimeout(ballonT));

  // naar binnen lopen; wie de vorige keer niks kocht, krijgt dat te horen
  const bezoek = save.winkels[W.verkoper] ??= {};
  const nietsGekocht = bezoek.gezien && !bezoek.kocht;
  bezoek.gezien = true; bezoek.kocht = false; bewaar();
  naarPose(ik, "staan", 10);
  loop_(ik, 128, 1100).then(() => { ik.x = 128; if (!weggaan) zeg(nietsGekocht ? "niks" : "welkom"); });
  const fxK = (tekst, kleur) => { const e = el("div", { className: `fx ${kleur}`, textContent: tekst }); e.style.left = `${ik.x}px`; e.style.top = `${GROND - 190}px`; stage.append(e); setTimeout(() => e.remove(), 950); };

  let tab = TABS[soort][0][0], pas = null, weggaan = false;
  const herbouw = () => wisselLook(ik, lookSpeler(save, pas ? heelAan(save, { ...save.aan, [pas.slot]: pas.id }) : heelAan(save)));
  const info = el("div", { className: "kaartk" }), paneel = el("div", { className: "panel winkel" });
  app().replaceChildren(wrap, el("div", { className: "kampgrid" }, info, paneel));

  async function vertrek() {
    if (weggaan) return; weggaan = true;
    bewaar();
    zeg("dag");
    await wait(700);
    ga("kamp", gebiedId);
  }

  function tekenInfo() {
    const nu = vechtwaarden(save, heelAan(save)), straks = pas ? vechtwaarden(save, heelAan(save, { ...save.aan, [pas.slot]: pas.id })) : nu;
    const rij = (label, a, b, fmt = (v) => v, omgekeerd = false) => {
      const d = (b - a) * (omgekeerd ? -1 : 1);
      return `<tr><td>${label}</td><td>${fmt(b)}${d ? ` <span class="${d > 0 ? "beter" : "slechter"}">${d > 0 ? "▲" : "▼"}</span>` : ""}</td></tr>`;
    };
    info.innerHTML = `<b>${esc(save.ch.naam)}</b><table>
      ${rij("Leven", nu.hp, straks.hp)}${rij("Uithouding", nu.sta, straks.sta)}${rij("Kracht", nu.kracht, straks.kracht)}${rij("Behendigheid", nu.beh, straks.beh)}${rij("Charisma", nu.charisma, straks.charisma)}
      ${rij("Bescherming", bescherming(nu.stukken), bescherming(straks.stukken))}
      <tr><td>Wapen</td><td>${WAPENS[straks.wapen].naam} (${WAPENS[straks.wapen].bereik === 2 ? "lang" : "kort"})</td></tr>
      ${rij("Schild", nu.blok, straks.blok, (v) => `blokt ${pct(1 - v)}`, true)}</table>
      <div class="geld">${save.goud} sestertii</div>
      <button class="hoofd grootknop" id="terug">⛺ Terug naar het kamp</button>`;
    info.querySelector("#terug").onclick = vertrek;
  }

  function teken() {
    tekenInfo();
    const tabs = el("div", { className: "tabs" }, ...TABS[soort].map(([s, t]) => el("button", { textContent: t, className: tab === s ? "on" : "", onclick: () => { tab = s; pas = null; herbouw(); teken(); } })));
    const lijst = inWinkel(save, gebiedId, soort, tab);
    const kaarten = lijst.map((it) => {
      const heb = save.bezit.includes(it.id), aan = save.aan[it.slot] === it.id, gepast = pas?.id === it.id, stuk = kapot(save, it.id), rep = heb ? reparatiePrijs(save, it.id) : 0;
      const knoppen = [];
      if (aan && !stuk) knoppen.push(el("button", { disabled: true, textContent: "Aan" }));
      else if (heb && !stuk) knoppen.push(el("button", { className: "hoofd", textContent: "Aantrekken", onclick: (e) => { e.stopPropagation(); trekAan(it); } }));
      else if (!heb) knoppen.push(el("button", { className: "hoofd", textContent: `Kopen · ${it.prijs}`, onclick: (e) => { e.stopPropagation(); koop(it); } }));
      if (rep && soort === "smid") knoppen.push(el("button", { className: stuk ? "hoofd" : "", textContent: `${stuk ? "Kapot! " : ""}Repareren · ${rep}`, onclick: (e) => { e.stopPropagation(); herstel(it, rep); } }));
      const doek = el("canvas", { className: "iplaatje" });
      const kaart = el("div", { className: `item${aan ? " aan" : ""}${gepast ? " gepast" : ""}${stuk ? " kapot" : ""}`, onclick: () => { pas = aan ? null : it; herbouw(); teken(); } },
        el("div", { className: "ikop" }, doek, el("div", {},
          el("div", { className: "inaam", textContent: it.naam }),
          el("div", { className: "iprijs", textContent: stuk ? "kapot" : heb ? (aan ? "draag je" : "in bezit") : it.prijs ? `${it.prijs} sestertii` : "gratis" }),
          it.waar.includes(gebiedId) ? null : el("div", { className: "ielders", textContent: "niet van hier" }))),
        stats(it), it.tekst ? el("div", { className: "itekst", textContent: it.tekst }) : null, el("div", { className: "iknop" }, ...knoppen));
      // het plaatje: jij met dit ding aan (of op)
      requestAnimationFrame(() => { if (doek.isConnected) plaatje(doek, lookSpeler(save, { ...heelAan(save), [it.slot]: it.id }), it.slot === "helm"); });
      return kaart;
    });
    const hint = soort === "smid" ? "Klik op iets om het te passen. Pantser slijt in gevechten en valt eraf als het op is: dan kun je het hier laten repareren." : "Klik op iets om het te passen. Verven is gratis.";
    paneel.replaceChildren(el("div", { className: "kop", textContent: `${W.titel} · ${V.naam.toUpperCase()}` }), tabs,
      el("div", { className: "hint", textContent: hint }),
      el("div", { className: "items" }, ...kaarten), soort === "kleermaker" || tab === "schild" ? (verf() ?? "") : "");
  }
  // gratis verven van wat je aan hebt of past
  function verf() {
    const rij = (label, key, lijst = VERF) => el("div", { className: "verfrij" }, el("span", { textContent: label }),
      el("div", { className: "chips" }, ...lijst.map((c) => { const b = el("button", { className: "sw" + (save.verf[key] === c ? " on" : ""), onclick: () => { save.verf[key] = c; bewaar(); herbouw(); teken(); } }); b.style.background = c; return b; })));
    const it = ITEM[pas && pas.tab === tab ? pas.id : save.aan[tab]];
    if (!it?.kleur) return null;
    const rijen = it.kleur === "boven" ? [rij("Stof", "boven"), rij("Rand", "trim")] : it.kleur === "schild" ? [rij("Kleur 1", "schild"), rij("Kleur 2", "schild2"),
      el("div", { className: "verfrij" }, el("span", { textContent: "Patroon" }), el("div", { className: "chips" }, ...PATTERNS.map((p) => el("button", { textContent: p, className: save.verf.patroon === p ? "on" : "", onclick: () => { save.verf.patroon = p; bewaar(); herbouw(); teken(); } }))))] : [rij("Kleur", it.kleur)];
    return el("div", { className: "verf" }, el("b", { textContent: "VERVEN (GRATIS)" }), ...rijen);
  }
  async function blij() { await naarPose(ik, "juich", 250); await tween(220, (t) => { ik.dy = Math.sin(t * Math.PI) * 0.06; }); await naarPose(ik, "staan", 300); }
  async function koop(it) {
    if (save.goud < it.prijs) { zeg("duur"); return; }
    save.goud -= it.prijs; save.bezit.push(it.id); save.aan[it.slot] = it.id; delete save.slijt[it.id]; bezoek.kocht = true; pas = null; bewaar();
    herbouw(); teken(); fxK(`−${it.prijs} sestertii`, "geel"); S.speel("munten"); zeg("gekocht");
    await blij();
  }
  async function herstel(it, prijs) {
    if (save.goud < prijs) { zeg("duur"); return; }
    save.goud -= prijs; repareer(save, it.id); bezoek.kocht = true; bewaar();
    herbouw(); teken(); fxK(`−${prijs} sestertii`, "geel"); S.speel("munten"); S.speel("blok", { vol: 0.5, toon: 1.3 }); zeg("gekocht");
  }
  function trekAan(it) { save.aan[it.slot] = it.id; pas = null; bewaar(); herbouw(); teken(); }
  teken();
});
