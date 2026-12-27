// Het kamp van een gebied: houten bordjes naar de smid en de kleermaakster (die hebben elk een
// eigen winkel met een verkoper: schermen/winkel.js), het restaurant (nog dicht), de training, je bed en
// de oefenpop. Vechten doe je niet hier maar op pad (schermen/gebied.js); alleen raids beginnen hier.
// Elk gebied heeft zijn eigen kamp (gebied.kamp: achtergrond, plek van de bordjes, naam).
import { app, vulMet } from "../kern/dom.js";
import { registreer, ga, hier, bijVertrek } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { podium, figuur, startLoop, lookSpeler, lookTegen, wisselLook, GROND } from "../kern/podium.js";
import { levelNu, vrijePunten } from "../spel/level.js";
import { GEBIED } from "../data/gebieden.js";
import { WINKELS, VERKOPERS } from "../data/winkels.js";
import { MAGIE } from "../data/betovering.js";
import { zijpaneel, bordje, tegel, zweef, knop, zet, titelbord, geld, kader, uitlegregel, menukaart, menuknoppen, plekken } from "../ui/onderdelen.js";
import * as S from "../kern/geluid.js";
import { clanWacht, wachtend, bijWachtend } from "../kern/oproepen.js";
import { overMij, menuStaand } from "./kamp/overmij.js";
import { isStaand } from "../kern/app.js";
import { makkers, makkerTip } from "./kamp/makkers.js";
import { makkersOpen } from "../spel/makkers.js";
import { maatInKamp } from "./kamp/maat.js";
import { maakTraining } from "../ui/training.js";
import { prikbord, nieuweKlussen } from "./kamp/prikbord.js";
import { prikbordOpen } from "../spel/prikbord.js";
import { raidbord } from "./kamp/raids.js";
import { rusten } from "./kamp/rusten.js";
import { oefenpop, popNu } from "./kamp/oefenpop.js";
import { inKamp } from "../spel/tocht.js";
import { plaatNaam } from "../data/rondom.js";
import { levenNu, heeftBed, prijsBed } from "../spel/reizen.js";
import { toonLes, metToets } from "../kern/les.js";
import { gaVerder, pakBericht, leven } from "../kern/tocht.js";
import { doodTekst } from "../data/gebied/afloop.js";
import { moves, moveVrij } from "./kamp/moves.js";
import { aankomst } from "./kamp/aankomst.js";
import { herinner } from "./kamp/herinnering.js";
import { rondeVan } from "../data/ronde.js";
import { titelVan } from "../spel/prestaties.js";

// Alles staat in beeld (ook op een telefoon): de vaste indeling van ui/onderdelen.js, met
// training en restaurant als paneel aan de kant waar je strijder niet staat.
// Je bent alleen in het kamp waar je tocht nu is; ben je ergens anders, dan kom je op de kaart. deel: open meteen dit paneel.
registreer("kamp", (_gebied = null, deel = null) => {
  if (!inKamp(save)) return gaVerder();
  const G = GEBIED[save.tocht.gebied], K = G.kamp, actief = hier();
  const { wrap, stage, zicht, scherm, ui } = podium(K.bg, { menu: () => [["Logboek", () => ga("logboek")], ...(isStaand() ? menuStaand(scherm) : [])] });
  S.sfeer(K.sfeer); stage.plaatlicht = plaatNaam(K.bg);
  const f = figuur(stage, lookSpeler(), K.x, 28), [popX, popY] = K.pop, pop = figuur(stage, lookTegen(popNu(G)), popX, popX > K.x ? -30 : 30, { grond: popY, schaal: 0.62 }), figs = [f, pop], maat = maatInKamp(stage, K, figs);
  startLoop(() => (stage.classList.contains("ruimte") ? [] : figs));   // bij de aankomst staat iedereen even in 3D
  const WK = WINKELS[G.id] ?? {};
  const kant = K.x < 320 ? "rechts" : "links";
  const bord = raidbord(G);
  let open = deel, P = null;

  // houten bordjes in het kamp
  const borden = {
    smid: bordje(stage, WK.smid?.bord ?? "SMID", K.borden.smid, () => kies("smid"), { icoon: "hamer", toets: "h" }),
    kleermaker: bordje(stage, WK.kleermaker?.bord ?? "KLEERMAAKSTER", K.borden.kleermaker, () => kies("kleermaker"), { icoon: "schaar", toets: "n" }),
    restaurant: K.borden.restaurant ? bordje(stage, WK.restaurant?.bord ?? "RESTAURANT", K.borden.restaurant, () => kies("restaurant")) : null,
    magie: WK.magie && MAGIE[G.id]?.open(save) ? bordje(stage, WK.magie.bord, K.borden.magie, () => kies("magie"), { icoon: "druppel", toets: "z" }) : null,
    training: bordje(stage, "TRAINING", K.borden.training, () => kies("training"), { toets: "t" }),
  };
  if (borden.restaurant) borden.restaurant.classList.add("dicht");
  // staand (telefoon rechtop) zijn de bordjes piepklein: daar staan dezelfde plekken als grote
  // tegels onder het beeld (in landschap verborgen, zie .plekken in ui/css/staand.css)
  // winkels tonen hun interieur; training en restaurant een uitsnede van het kamp rond hun bordje
  const rond = (doel) => { if (K.beeld?.[doel]) return K.beeld[doel]; const [x, y] = K.borden[doel]; return [x + 40, y + 60]; };
  const plekTegel = (doel, naam, sub, aan = false) => {
    const w = WK[doel] ?? {}, binnen = w.verkoper && w.bg;
    return tegel(naam, () => kies(doel), { beeld: binnen ? w.bg : K.bg, focus: binnen ? null : rond(doel), sub, aan, dicht: doel === "restaurant", toets: { smid: "h", kleermaker: "n", training: "t", magie: "z" }[doel] });
  };
  const puntTekst = () => { const n = vrijePunten(save); return n ? ` · ${n} ${n === 1 ? "punt" : "punten"} vrij` : ""; };
  const rij = plekken();
  const tekenPlekken = () => rij.vul(
    WK.smid?.verkoper && plekTegel("smid", WK.smid.titel, VERKOPERS[WK.smid.verkoper]?.naam),
    WK.kleermaker?.verkoper && plekTegel("kleermaker", WK.kleermaker.titel, VERKOPERS[WK.kleermaker.verkoper]?.naam),
    borden.magie && plekTegel("magie", WK.magie.titel, VERKOPERS[WK.magie.verkoper]?.naam),
    plekTegel("training", "TRAINING", `Level ${levelNu(save)}${puntTekst()}`, open === "training"),
    prikbordOpen(save) && tegel("PRIKBORD", () => kies("prikbord"), { beeld: K.bg, focus: rond("smid"), sub: nieuweKlussen() ? "Drie nieuwe klussen" : "De klussen van vandaag", aan: open === "prikbord", toets: "p" }),
    bord.open() && tegel("RAIDS", () => kies("missies"), { beeld: K.bg, focus: rond("training"), sub: bord.sub(), aan: open === "missies", toets: "b" }),
    // hoogstens zes tegels, anders past het niet op een kleine telefoon: dan zonder het restaurant, dat toch dicht is
    K.borden.restaurant && !(borden.magie && prikbordOpen(save) && bord.open()) && plekTegel("restaurant", WK.restaurant?.titel ?? "RESTAURANT", "Komt nog"));
  ui.paneel.append(rij);
  const fxK = (tekst, kleur, x = f.x, y = GROND - 190) => zweef(stage, x, y, tekst, kleur, 1400);
  // vaste indeling (ui/onderdelen.js): linksboven waar je bent en je geld, rechtsboven je strijder
  // en het menu, onderin wat je hier kunt doen
  const tekenKop = () => zet(ui.links, titelbord(`${K.naam(save)}${rondeVan(save) ? ` · RONDE ${rondeVan(save) + 1}` : ""}`, `${titelVan(save)} · Level ${levelNu(save)} · leven ${leven()}`), geld(save));
  tekenKop();
  ui.rechts.prepend(...overMij(scherm));
  bijVertrek(bijWachtend((n) => { for (const k of scherm.querySelectorAll(".vriendknop")) k.classList.toggle("tip", !!n); for (const k of scherm.querySelectorAll(".clanknop")) k.classList.toggle("tip", !!clanWacht()); tipMenu(); }));
  // staand staan Vrienden en Clan in het menu: een stip op de menuknop als daar iets wacht
  function tipMenu() { ui.rechts.querySelector(".menuknop")?.classList.toggle("tip", isStaand() && !!(wachtend() || clanWacht())); }
  tipMenu();
  vulMet(app(), wrap);

  function kies(doel) {
    if (doel === "smid" || doel === "kleermaker" || doel === "magie") return WK[doel]?.verkoper ? ga("winkel", G.id, doel) : null;
    if (doel === "restaurant") { const [x, y] = K.borden.restaurant; S.speel("ritsel", { vol: 0.5 }); fxK("GESLOTEN", "grijs", x, y - 10); }
    open = open === doel ? null : doel; teken();
  }
  function tekenBalk() {
    const { hp, max } = levenNu(save), gewond = hp < max;
    zet(ui.onder,
      knop("Op pad", () => ga("gebied"), { hoofd: true, icoon: "kaart", stapel: true, klas: "breed", titel: "Op pad: de kaart van het gebied", toets: "enter k" }),
      prikbordOpen(save) ? knop("Prikbord", () => kies("prikbord"), { icoon: "prikbord", stapel: true, aan: open === "prikbord", klas: `liggend${nieuweKlussen() ? " tip" : ""}`, titel: "Prikbord: de klussen van vandaag en de baas van de week", toets: "p" }) : null,
      makkersOpen(save) ? knop("Makkers", () => kies("makkers"), { icoon: "vuur", stapel: true, aan: open === "makkers", klas: makkerTip(G) ? "tip" : "", titel: "Makkers: praten, spelen, en samen op pad", toets: "m" }) : null,
      knop("Rusten", () => kies("rusten"), { icoon: "bed", stapel: true, aan: open === "rusten", klas: gewond ? "tip" : "", titel: `Rusten: leven ${hp}/${max}, je bed en drankjes`, toets: "r" }),
      knop("Oefenpop", () => kies("oefenpop"), { icoon: "pop", stapel: true, aan: open === "oefenpop", titel: "Oefenpop: test je wapens op een man van stro", toets: "o" }),
      knop("Training", () => kies("training"), { icoon: "vuist", stapel: true, aan: open === "training", klas: `liggend${vrijePunten(save) ? " tip" : ""}`, titel: `Training: level ${levelNu(save)}${puntTekst()}`, toets: "t" }),
      bord.open() ? knop("Raids", () => kies("missies"), { icoon: "rol", stapel: true, aan: open === "missies", klas: "liggend", titel: "Raids: samen met andere spelers", toets: "b" }) : null,
      knop("Uitrusting", () => ga("uitrusting", G.id), { icoon: "helm", stapel: true, titel: "Uitrusting: al je spullen", toets: "i" }),
      knop("Kisten", () => ga("kisten", G.id), { icoon: "kist", stapel: true, klas: `${open ? "liggend" : ""}${save.kisten.length ? " tip" : ""}`, titel: save.kisten.length ? `Kisten: ${save.kisten.length} om te openen` : "Kisten: hoe je ze verdient", toets: "c" }),
      // wat je niet elke keer nodig hebt, staat staand in het menu (overmij.js: menuStaand)
      knop("Uiterlijk", () => ga("maker"), { icoon: "schaar", stapel: true, klas: "liggend", titel: "Uiterlijk: je haar, je lijf en je naam", toets: "u" }),
      // staand staat het logboek in het menu en op de kaart van het gebied
      knop("Logboek", () => ga("logboek"), { icoon: "boek", stapel: true, klas: "liggend", titel: "Logboek: wie je tegenkwam en wat er gezegd is", toets: "d" }));
  }
  function teken() {
    for (const [k, b] of Object.entries(borden)) b?.classList.toggle("on", k === open);
    tekenBalk(); tekenPlekken();
    if (P?.voor !== open) { P?.weg(); P = null; }    // hetzelfde paneel blijft staan (en gescrold)
    if (!open) return;
    P ??= Object.assign(zijpaneel(scherm, { kant, sluit: () => { open = null; teken(); } }), { voor: open });
    if (open === "training") return tekenTraining();
    if (open === "prikbord") return prikbord(P, G.id, scherm, () => { tekenKop(); tekenBalk(); });
    if (open === "missies") return bord.teken(P);
    if (open === "rusten") return rusten(P, () => { tekenKop(); teken(); });
    if (open === "makkers") return makkers(P, G, scherm, () => { tekenKop(); teken(); maat.bij(); });
    if (open === "oefenpop") return oefenpop(P, G, () => wisselLook(pop, lookTegen(popNu(G))));
    if (open === "restaurant") {
      P.kop(`${WK.restaurant?.titel ?? "HET RESTAURANT"} · GESLOTEN`);
      P.vul(kader(null, uitlegregel(WK.restaurant?.dicht ?? "Hier kun je later eten.")));
    }
  }

  // Je level, en je punten verdelen over de stats (ui/training.js); daaronder je moves
  function tekenTraining() {
    P.training ??= maakTraining(P, { save, extra: () => moves(G.id), klaar: () => { wisselLook(f, lookSpeler()); tekenKop(); tekenBalk(); tekenPlekken(); } });
    P.training.teken();
  }
  teken();
  // de eerste keer hier: het gebied vertelt hoe je aankomt (gebied.aankomst), daarna het kamp
  save.gezien ??= {};
  const bericht = pakBericht();
  if (G.aankomst && !save.gezien[G.id]) herinner(scherm, tekenKop, () => actief() && aankomst({ G, stage, zicht, scherm, ui, f, borden }));   // eerst wat hij nog van je moet weten
  else if (bericht) { const L = menukaart(scherm, "WAKKER", uitlegregel(bericht.tekst), uitlegregel(doodTekst(bericht.dood)), menuknoppen(knop("Sta op", () => L.sluit(), { hoofd: true, toets: "enter" }))); }
  else herinner(scherm, tekenKop);
  if (!G.aankomst || save.gezien[G.id]) maat.zeg(!!bericht);
  // de tips van het kamp (data/lessen.js), wat nu het meest helpt eerst
  const { hp, max } = levenNu(save), wond = hp < max, bed = heeftBed(save), knopje = (t) => metToets(scherm, t);
  if (G.aankomst && !save.gezien[G.id]) return;
  toonLes([vrijePunten(save) ? ["punt", knopje("t")] : null, moveVrij() ? ["move", knopje("t")] : null, wond && !bed && save.goud >= prijsBed(G.id) ? ["bed", knopje("r")] : null, wond && bed ? ["slaap", knopje("r")] : null,
    ["pad", knopje("k")], save.winst > 2 ? ["pop", knopje("o")] : null]);
});
