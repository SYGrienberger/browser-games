// De voedselwinkel van een kamp (De Kookpot, De Taverne, De Rokerij …): eten, dranken, runenstenen, en slapen in je eigen bed.
//   ga("herberg", gebiedId, deel)      deel: eten, dranken, stenen of slapen
// Wat er te koop is en wat het doet: spel/proviand.js (je bed: spel/reizen.js). De koks: data/koks.js.
import { app, vulMet, tween, wait } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { handel, Nee } from "../kern/handel.js";
import { podium, figuur, startLoop, naarPose, lookSpeler } from "../kern/podium.js";
import { GEBIED } from "../data/gebieden.js";
import { WINKELS } from "../data/winkels.js";
import { KOKS } from "../data/koks.js";
import { kokZegt } from "../data/kokpraat.js";
import { ETEN, etenIn } from "../data/eten.js";
import { BUIDEL, DRANKEN, TRAPNAAM } from "../data/buidel.js";
import { inKamp, MAX_DRANK } from "../spel/tocht.js";
import { levenNu, heeftBed, prijsBed } from "../spel/reizen.js";
import { MAX_ETEN, MAX_BUIDEL, knapzak, buidel, inKnapzak, inBuidel, prijsEten, prijsDrank, prijsBuidel, teKoop, smaakt } from "../spel/proviand.js";
import { icoon } from "../ui/pixel.js";
import { zijpaneel, zet, knop, terugKnop, titelbord, geld, rail, chip, uitlegregel, kaartje, kaartjes, zweef, tekstballon } from "../ui/onderdelen.js";
import { toestand } from "./kaart/reis.js";
import { eetTekst } from "./kaart/knapzak.js";
import * as S from "../kern/geluid.js";

const DELEN = [{ id: "eten", kort: "Eten", icoon: "bout" }, { id: "dranken", kort: "Dranken", icoon: "fles" }, { id: "stenen", kort: "Stenen", naam: "Runenstenen", icoon: "rune" }, { id: "slapen", kort: "Slapen", icoon: "bed" }];

const PRAAT = { koopeten: "gekocht", slaap: "slaap" };

registreer("herberg", (gebiedId, deel = null) => {
  if (!inKamp(save) || save.tocht.gebied !== gebiedId) return ga("kamp");
  const K = GEBIED[gebiedId].kamp, W = WINKELS[gebiedId].restaurant, kok = KOKS[gebiedId], { wrap, stage, scherm, ui } = podium(K.bg);
  S.sfeer(K.sfeer);
  const hij = figuur(stage, kok.look, 520, -30), ik = figuur(stage, lookSpeler(), 400, 34);
  startLoop(() => [hij, ik]);
  // de kok praat (data/kokpraat.js): als je binnenkomt, eten koopt, gaat slapen en weggaat
  const ballon = tekstballon(stage, [520, 142]);
  let weg = false;
  function zeg(soort) { const t = kokZegt(gebiedId, soort), klaar = S.zeg(t); ballon.zeg(t, undefined, klaar); klaar.then((ja) => ja && ballon.stil(600)); }
  async function vertrek() { if (weg) return; weg = true; zeg("dag"); await wait(700); ga("kamp"); }
  const gewond = () => { const { hp, max } = levenNu(save); return hp < max; };
  let nu = deel ?? (gewond() ? "slapen" : "eten");
  const P = zijpaneel(scherm, { kant: "links" });
  vulMet(app(), wrap);

  // ook wat je van elders meebracht staat ertussen (dat kun je hier alleen niet kopen)
  const plus = (vak, lijst) => [...lijst, ...Object.keys(vak).filter((id) => !lijst.includes(id))];
  const koopknop = (tekst, prijs, vol, koop, extra = {}) => knop(vol ? "Vol" : tekst, () => doe(...koop, "munten"), { uit: vol || prijs > save.goud, icoon: "munt", sub: `${prijs}`, titel: vol ? "Er past niets meer bij" : prijs > save.goud ? "Te duur" : "Kopen", ...extra });
  const heb = (n, wat = "") => (n ? chip(`${wat}${n}× bij je`, "groen") : null);
  async function doe(soort, d, geluid, tekst = null) {
    let r; try { r = handel(soort, d); } catch (e) { if (!(e instanceof Nee)) throw e; zweef(stage, ik.x, 150, e.message, "grijs", 1200); return; }
    S.speel(geluid, { vol: 0.5 }); teken();
    if (PRAAT[soort]) zeg(PRAAT[soort]);
    if (tekst) zweef(stage, ik.x, 150, tekst(r), "groen", 1400);
    await naarPose(ik, "juich", 220); await tween(200, (t) => { ik.dy = Math.sin(t * Math.PI) * 0.05; }); await naarPose(ik, "staan", 280);
  }

  const UITLEG = {
    eten: () => `Eten geneest je onderweg, en met een volle maag begin je je volgende gevecht met extra leven. In je knapzak: ${inKnapzak(save)}/${MAX_ETEN}.`,
    dranken: () => `Peperduur, dus bewaar ze voor een baas waar je niet langs komt. Drinken kost je beurt. In je buidel: ${inBuidel(save)}/${MAX_BUIDEL}, en ${save.tocht.drank}/${MAX_DRANK} gewone.`,
    stenen: () => `In elke steen zit één spreuk. Breek hem in een gevecht: je hoeft de spreuk niet te kennen. In je buidel: ${inBuidel(save)}/${MAX_BUIDEL}.`,
  };
  const kaart = {
    eten: () => plus(knapzak(save), etenIn(gebiedId)).map((id) => { const E = ETEN[id], n = knapzak(save)[id], hap = smaakt(save, id);
      return kaartje({ naam: E.naam, beeld: icoon(E.icoon, 3), tekst: `${E.tekst} ${eetTekst(save, id)}`, voet: [heb(n),
        E.gebied === gebiedId ? koopknop("Kopen", prijsEten(id), inKnapzak(save) >= MAX_ETEN, ["koopeten", { id }]) : null,
        n ? knop(hap ? "Opeten" : "Je zit vol", () => doe("eet", { id }, "ritsel", (r) => (r.hp ? `+${r.hp} ♥` : "VOLLE MAAG")), { hoofd: gewond() && !!hap, uit: !hap, icoon: "bout" }) : null] }); }),
    // één kaartje per soort drank, met een knop per trap
    dranken: () => Object.entries(DRANKEN).map(([soort, D]) => {
      const hier = teKoop(gebiedId).dranken, ids = plus(buidel(save), hier).filter((id) => BUIDEL[id]?.soort === soort).sort(), vol = inBuidel(save) >= MAX_BUIDEL, gewoon = soort === "heel";
      const trappen = [...(gewoon ? [[0, D.trappen[0]]] : []), ...ids.map((id) => [BUIDEL[id].trap, BUIDEL[id].kracht])];
      return kaartje({ naam: D.naam, beeld: icoon(D.icoon, 3, { map: { R: D.kleur[0], r: D.kleur[1] } }), tekst: trappen.map(([t, k]) => `${TRAPNAAM[t]}: ${D.wat(k)}.`).join(" "), voet: [
        gewoon ? heb(save.tocht.drank, "I: ") : null, ...ids.map((id) => heb(buidel(save)[id], `${TRAPNAAM[BUIDEL[id].trap]}: `)),
        gewoon ? koopknop("I", prijsDrank(save), save.tocht.drank >= MAX_DRANK, ["koopdrank", undefined]) : null,
        ...ids.filter((id) => hier.includes(id)).map((id) => koopknop(TRAPNAAM[BUIDEL[id].trap], prijsBuidel(save, id), vol, ["koopbuidel", { id }]))] });
    }),
    stenen: () => plus(buidel(save), teKoop(gebiedId).stenen).filter((id) => BUIDEL[id]?.steen).map((id) => { const X = BUIDEL[id];
      return kaartje({ naam: X.kort, beeld: icoon(X.icoon, 3, { map: X.map }), tekst: X.tekst, voet: [heb(buidel(save)[id]), teKoop(gebiedId).stenen.includes(id) ? koopknop("Kopen", prijsBuidel(save, id), inBuidel(save) >= MAX_BUIDEL, ["koopbuidel", { id }]) : null] }); }),
  };
  const tekenWaren = () => P.vul(nu === "eten" ? toestand() : null, uitlegregel(UITLEG[nu]()), kaartjes(...kaart[nu]()));
  function tekenSlapen() {
    const { hp, max } = levenNu(save), pb = prijsBed(gebiedId);
    P.vul(toestand(), heeftBed(save) ? kaartje({ naam: "Je bed", tekst: "Stro, een deken en een dak. Je wordt helemaal heel wakker.", voet: [
      knop(hp < max ? "Slapen" : "Je bent uitgerust", () => doe("slaap", undefined, "ritsel", () => "UITGERUST"), { hoofd: hp < max, uit: hp >= max, icoon: "bed", toets: "enter" })] })
      : kaartje({ naam: "Een bed", tekst: "Zonder bed slaap je op de grond, en daar geneest niemand van. Eén keer kopen, daarna slaap je hier altijd gratis.", voet: [
        chip(`${pb} sestertii`, save.goud >= pb ? "goud" : "rood"), knop("Koop het bed", () => doe("koopbed", undefined, "winst"), { hoofd: hp < max, uit: save.goud < pb, icoon: "bed", titel: save.goud < pb ? "Te duur" : "Een bed in dit kamp", toets: "enter" })] }),
    uitlegregel("Ga je dood, dan kost dat een Soulpoint (of een kwart van je geld als je er geen hebt) en word je hier wakker."));
  }
  function teken() {
    zet(ui.links, terugKnop(vertrek, "Terug naar het kamp"), titelbord(W.titel, kok.naam), geld(save));
    zet(ui.rail, rail(DELEN.map((D) => ({ ...D, tip: D.id === "slapen" && gewond() })), nu, (id) => { nu = id; teken(); P.inhoud.scrollTop = 0; }));
    P.kop(DELEN.find((D) => D.id === nu).naam?.toUpperCase() ?? DELEN.find((D) => D.id === nu).kort.toUpperCase());
    if (nu === "slapen") tekenSlapen(); else tekenWaren();
  }
  teken();
  zeg(save.goud < Math.min(...etenIn(gebiedId).map(prijsEten)) ? "duur" : "welkom");
});
