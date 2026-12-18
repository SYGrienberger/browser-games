// Een winkel in het kamp: je loopt naar binnen, de verkoper staat achter de toonbank en zegt
// iets (met stem). Links in beeld de waren per tabblad, elk met een ronddraaiend plaatje en alle
// getallen; klik erop om het te passen (dan zie je wat er verandert). Bij de smid kun je ook kapot pantser laten repareren, bij de kleermaakster verven.
// ga("winkel", gebiedId, "smid" | "kleermaker")
import { el, esc, tween, wait, app } from "../kern/dom.js";
import { registreer, ga, bijVertrek } from "../kern/schermen.js";
import { save, bewaar } from "../kern/opslag.js";
import { podium, figuur, startLoop, naarPose, loop_, lookSpeler, wisselLook, GROND } from "../kern/podium.js";
import { PATTERNS } from "../spel/figuur.js";
import { ITEM, TABS, VERF, inWinkel, heelAan, kapot, reparatiePrijs, repareer } from "../spel/winkel.js";
import { GEBIED } from "../data/gebieden.js";
import { VERKOPERS, WINKELS, regel } from "../data/winkels.js";
import { zijpaneel, tabs as tabBalk, zweef } from "../ui/onderdelen.js";
import { itemStats, strijderStats } from "../ui/stats.js";
import { toonStrijder, itemPlaatje } from "../ui/strijder.js";
import * as S from "../kern/geluid.js";

registreer("winkel", (gebiedId, soort) => {
  const G = GEBIED[gebiedId], W = WINKELS[gebiedId]?.[soort];
  if (!W?.verkoper) return ga("kamp", gebiedId);
  const V = VERKOPERS[W.verkoper];
  const { wrap, stage, scherm } = podium(W.bg);
  S.sfeer(G.kamp.sfeer);
  // de verkoper achter de toonbank (kleiner: verder weg), de toonbank er als stukje achtergrond overheen
  const [nx, ny, nk] = W.npc;
  const npc = figuur(stage, V.look, nx, -16, { grond: ny, schaal: nk, schaduw: false });
  const [tx, ty, tb, th] = W.toonbank;
  stage.append(el("div", { className: "toonbank", style: `left:${tx}px;top:${ty}px;width:${tb}px;height:${th}px;background-image:url(${W.bg});background-position:-${tx}px -${ty}px` }));
  const ik = figuur(stage, lookSpeler(), -40, 40);
  ik.canvas.style.zIndex = 3;
  startLoop(() => [npc, ik]);
  const ballon = el("div", { className: "ballon" });
  ballon.style.left = `${Math.min(520, Math.max(400, nx))}px`; ballon.style.top = `${Math.max(70, ny - 180 * nk)}px`;
  stage.append(ballon);
  const ikX = Math.max(330, nx - 55);                 // naast de toonbank, rechts van het paneel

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
  loop_(ik, ikX, 1500).then(() => { ik.x = ikX; if (!weggaan) zeg(nietsGekocht ? "niks" : "welkom"); });
  const fxK = (tekst, kleur) => zweef(stage, ik.x, GROND - 190, tekst, kleur, 950);

  let tab = TABS[soort][0][0], pas = null, weggaan = false;
  const herbouw = () => wisselLook(ik, lookSpeler(save, pas ? heelAan(save, { ...save.aan, [pas.slot]: pas.id }) : heelAan(save)));
  const P = zijpaneel(scherm, { kant: "links" });
  const plaatje = itemPlaatje(save);
  app().replaceChildren(wrap);

  async function vertrek() {
    if (weggaan) return; weggaan = true;
    bewaar();
    zeg("dag");
    await wait(700);
    ga("kamp", gebiedId);
  }

  // wat er verandert als je dit past: alleen de regels met een ▲ of ▼
  function verschil() {
    if (!pas) return null;
    const t = strijderStats(save, { straks: heelAan(save, { ...save.aan, [pas.slot]: pas.id }) });
    for (const tr of [...t.rows]) if (!tr.querySelector(".beter, .slechter") && !tr.classList.contains("sectie")) tr.remove();
    for (const tr of [...t.rows]) if (tr.classList.contains("sectie") && (!tr.nextElementSibling || tr.nextElementSibling.classList.contains("sectie"))) tr.remove();
    return el("div", { className: "verschil" }, el("b", { textContent: `${pas.naam.toUpperCase()} PASSEN` }), t.rows.length ? t : el("small", { textContent: "Verandert niks aan je getallen." }));
  }

  function teken() {
    P.kop(W.titel,
      el("span", { className: "zpgeld", textContent: `${save.goud} sestertii` }),
      el("button", { className: "zpknop", textContent: "📜", title: "Jouw strijder: alle getallen", onclick: () => toonStrijder(scherm, save) }),
      el("button", { className: "zpknop", textContent: "← Kamp", onclick: vertrek }));
    const tabs = tabBalk(TABS[soort], tab, (s) => { tab = s; pas = null; herbouw(); teken(); P.inhoud.scrollTop = 0; });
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
          it.waar.includes(gebiedId) ? null : el("div", { className: "ielders", textContent: "niet van hier" }),
          it.tekst ? el("div", { className: "itekst", textContent: it.tekst }) : null)),
        itemStats(it, save), el("div", { className: "iknop" }, ...knoppen));
      plaatje(doek, it);                        // alleen het ding zelf, ronddraaiend
      return kaart;
    });
    const hint = soort === "smid" ? "Klik op iets om het te passen. Pantser slijt in gevechten en valt eraf als het op is: dan kun je het hier laten repareren." : "Klik op iets om het te passen. Kleding beschermt een beetje en slijt niet. Verven is gratis.";
    P.vul(tabs, verschil() ?? el("div", { className: "hint", textContent: hint }),
      el("div", { className: "items" }, ...kaarten), soort === "kleermaker" || tab === "schild" ? verf() : null);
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
