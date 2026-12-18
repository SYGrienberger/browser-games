// Een winkel in het kamp: je loopt naar binnen, de verkoper staat achter de toonbank en zegt
// iets (met stem). Rechts de afdelingen, links de waren als ronddraaiende tegels; tik erop om
// het te passen en te zien wat er verandert. Bij de smid kun je ook pantser laten repareren;
// verven (afdeling Verf) is gratis.
// ga("winkel", gebiedId, "smid" | "kleermaker")
import { el, tween, wait, app } from "../kern/dom.js";
import { registreer, ga, bijVertrek } from "../kern/schermen.js";
import { save, bewaar } from "../kern/opslag.js";
import { podium, figuur, startLoop, naarPose, loop_, lookSpeler, wisselLook } from "../kern/podium.js";
import { PATTERNS } from "../spel/figuur.js";
import { ITEM, TABS, VERF, inWinkel, heelAan, kapot, reparatiePrijs, repareer } from "../spel/winkel.js";
import { GEBIED } from "../data/gebieden.js";
import { VERKOPERS, WINKELS, regel } from "../data/winkels.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, geld, rail, chip } from "../ui/onderdelen.js";
import { itemStats, strijderStats } from "../ui/stats.js";
import { toonStrijder, itemPlaatje } from "../ui/strijder.js";
import * as S from "../kern/geluid.js";

registreer("winkel", (gebiedId, soort) => {
  const G = GEBIED[gebiedId], W = WINKELS[gebiedId]?.[soort];
  if (!W?.verkoper) return ga("kamp", gebiedId);
  const V = VERKOPERS[W.verkoper];
  const { wrap, stage, scherm, ui } = podium(W.bg);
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
  ballon.style.left = `${Math.min(470, Math.max(390, nx))}px`; ballon.style.top = `${Math.max(70, ny - 180 * nk)}px`;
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

  // De winkel volgt de vaste indeling (ui/onderdelen.js): links terug, het bord en je geld; rechts
  // de afdelingen (rail); links het paneel met de waren als tegels en daaronder wat je gekozen hebt.
  const AFD = [...TABS[soort], { id: "verf", naam: "Verven (gratis)", kort: "Verf", icoon: "kwast" }];
  let tab = AFD[0].id, kies = null, pas = null, weggaan = false;
  const afd = () => AFD.find((a) => a.id === tab);
  const herbouw = () => wisselLook(ik, lookSpeler(save, pas ? heelAan(save, { ...save.aan, [pas.slot]: pas.id }) : heelAan(save)));
  const P = zijpaneel(scherm, { kant: "links" });
  const plaatje = itemPlaatje(save);
  const bord = titelbord(W.titel);
  zet(ui.links, terugKnop(() => vertrek(), "Terug naar het kamp"), bord, geld(save));
  ui.rechts.prepend(knop("", () => toonStrijder(scherm, save), { icoon: "gezicht", titel: "Jouw strijder: alle getallen" }));
  app().replaceChildren(wrap);

  async function vertrek() {
    if (weggaan) return; weggaan = true;
    bewaar();
    zeg("dag");
    await wait(700);
    ga("kamp", gebiedId);
  }
  function naarAfdeling(id) {
    tab = id; pas = null; kies = null; herbouw(); teken(); P.inhoud.scrollTop = 0;
  }

  // wat er verandert als je dit past: alleen wat beter (▲) of slechter (▼) wordt, als chips
  function verschil(it) {
    const t = strijderStats(save, { straks: heelAan(save, { ...save.aan, [it.slot]: it.id }) });
    const rijen = [...t.querySelectorAll("tr")].filter((tr) => tr.querySelector(".beter, .slechter"));
    if (!rijen.length) return el("div", { className: "verschil leeg", textContent: "Verandert niks aan je getallen." });
    return el("div", { className: "verschil" }, ...rijen.map((tr) => {
      const [l, w] = tr.cells, beter = !!w.querySelector(".beter");
      return el("span", { className: beter ? "beter" : "slechter", title: tr.title }, `${beter ? "▲" : "▼"} ${l.textContent.replace(/ \(.*\)$/, "")} `, el("b", { textContent: w.firstChild.textContent }));
    }));
  }

  function teken() {
    zet(ui.rail, rail(AFD, tab, naarAfdeling));
    if (tab === "verf") { P.kop("VERVEN · GRATIS"); P.vul(verf()); return; }
    const lijst = inWinkel(save, gebiedId, soort, tab);
    kies = (kies && lijst.find((i) => i.id === kies.id)) ?? lijst.find((i) => save.aan[i.slot] === i.id) ?? lijst[0];
    P.kop(afd().naam.toUpperCase());
    const tegels = lijst.map((it) => {
      const heb = save.bezit.includes(it.id), aan = save.aan[it.slot] === it.id, stuk = kapot(save, it.id);
      const doek = el("canvas", { className: "iplaatje" });
      plaatje(doek, it);                        // alleen het ding zelf, ronddraaiend
      return el("button", { className: ["tegel", aan && "aan", kies?.id === it.id && "gekozen", stuk && "kapot", !heb && it.prijs > save.goud && "duur"].filter(Boolean).join(" "), title: it.naam, onclick: () => kiesItem(it) },
        doek, el("small", { textContent: stuk ? "kapot" : aan ? "aan" : heb ? "van jou" : it.prijs ? `${it.prijs}` : "gratis" }));
    });
    P.vul(el("div", { className: "tegels" }, ...tegels), kies ? detail(kies) : el("p", { className: "hint", textContent: "Hier verkopen ze niks van deze soort." }));
  }
  function kiesItem(it) {
    kies = it; pas = save.aan[it.slot] === it.id ? null : it;
    herbouw(); teken();
  }
  // het gekozen item: naam, wat je ermee kunt, alle getallen, het verschil en de knoppen
  function detail(it) {
    const heb = save.bezit.includes(it.id), aan = save.aan[it.slot] === it.id, stuk = kapot(save, it.id), rep = heb && soort === "smid" ? reparatiePrijs(save, it.id) : 0;
    const knoppen = [
      aan && !stuk ? knop("Draag je al", null, { uit: true }) : null,
      heb && !aan && !stuk ? knop("Aantrekken", () => trekAan(it), { hoofd: true }) : null,
      !heb ? knop(it.prijs ? `Kopen` : "Pakken", () => koop(it), { hoofd: true, icoon: it.prijs ? "munt" : null, sub: it.prijs ? `${it.prijs}` : null, klas: it.prijs > save.goud ? "teduur" : "" }) : null,
      rep ? knop(stuk ? "Repareren" : "Opknappen", () => herstel(it, rep), { hoofd: stuk, icoon: "hamer", sub: `${rep}` }) : null,
    ];
    return el("div", { className: `detail${stuk ? " kapot" : ""}` },
      el("div", { className: "dkop" },
        el("div", { className: "dnaam" }, el("b", { textContent: it.naam }),
          stuk ? chip("kapot", "rood") : aan ? chip("draag je", "groen") : heb ? chip("van jou") : null,
          it.waar.includes(gebiedId) ? null : chip("niet van hier", "", "Dit verkopen ze hier niet, maar het is wel van jou")),
        el("div", { className: "dknoppen" }, ...knoppen.filter(Boolean))),
      // past je het, dan zie je wat er verandert; anders wat het is
      pas?.id === it.id ? verschil(it) : it.tekst ? el("p", { className: "dtekst", textContent: it.tekst }) : null,
      itemStats(it, save));
  }
  // gratis verven: elk ding dat je aan hebt uit deze winkel met een kleur
  function verf() {
    const rij = (label, key, lijst = VERF) => el("div", { className: "verfrij" }, el("span", { textContent: label }),
      el("div", { className: "chips" }, ...lijst.map((c) => { const b = el("button", { className: "sw" + (save.verf[key] === c ? " on" : ""), title: c, onclick: () => { save.verf[key] = c; bewaar(); herbouw(); teken(); } }); b.style.background = c; return b; })));
    const blokken = TABS[soort].map((a) => ITEM[save.aan[a.id === "leden" ? "armen" : a.id]]).filter((it, i, l) => it?.kleur && l.indexOf(it) === i).map((it) => {
      const rijen = it.kleur === "boven" ? [rij("Stof", "boven"), rij("Rand", "trim")] : it.kleur === "schild" ? [rij("Kleur 1", "schild"), rij("Kleur 2", "schild2"),
        el("div", { className: "verfrij" }, el("span", { textContent: "Patroon" }), el("div", { className: "chips" }, ...PATTERNS.map((p) => el("button", { textContent: p, className: save.verf.patroon === p ? "on" : "", onclick: () => { save.verf.patroon = p; bewaar(); herbouw(); teken(); } }))))] : [rij("Kleur", it.kleur)];
      return el("div", { className: "verf" }, el("b", { textContent: it.naam }), ...rijen);
    });
    return blokken.length ? blokken : el("p", { className: "hint", textContent: "Je draagt nog niks uit deze winkel dat je kunt verven." });
  }
  async function blij() { await naarPose(ik, "juich", 250); await tween(220, (t) => { ik.dy = Math.sin(t * Math.PI) * 0.06; }); await naarPose(ik, "staan", 300); }
  async function koop(it) {
    if (save.goud < it.prijs) { zeg("duur"); return; }
    save.goud -= it.prijs; save.bezit.push(it.id); save.aan[it.slot] = it.id; delete save.slijt[it.id]; bezoek.kocht = true; pas = null; bewaar();
    herbouw(); teken(); S.speel("munten"); zeg("gekocht");
    await blij();
  }
  async function herstel(it, prijs) {
    if (save.goud < prijs) { zeg("duur"); return; }
    save.goud -= prijs; repareer(save, it.id); bezoek.kocht = true; bewaar();
    herbouw(); teken(); S.speel("munten"); S.speel("blok", { vol: 0.5, toon: 1.3 }); zeg("gekocht");
  }
  function trekAan(it) { save.aan[it.slot] = it.id; pas = null; bewaar(); herbouw(); teken(); }
  teken();
});
