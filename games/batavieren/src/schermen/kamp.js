// Het kamp van een gebied: houten bordjes naar de smid en de kleermaakster (die hebben elk een
// eigen winkel met een verkoper: schermen/winkel.js), het restaurant (nog dicht) en de training.
// Elk gebied heeft zijn eigen kamp (gebied.kamp: achtergrond, plek van de bordjes, naam).
import { app, vulMet } from "../kern/dom.js";
import { registreer, ga, bijVertrek } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { podium, figuur, startLoop, lookSpeler, wisselLook, GROND } from "../kern/podium.js";
import { levelNu, vrijePunten } from "../spel/level.js";
import { GEBIED, kampVan, ranglijstOpen } from "../data/gebieden.js";
import { WINKELS, VERKOPERS } from "../data/winkels.js";
import { vrijTegen } from "../data/vrijspel.js";
import { zijpaneel, bordje, tegel, zweef, knop, zet, titelbord, geld, kader, uitlegregel, alleenStaand, plekken } from "../ui/onderdelen.js";
import { toonStrijder } from "../ui/strijder.js";
import * as S from "../kern/geluid.js";
import { wachtend, clanWacht, bijWachtend } from "../kern/oproepen.js";
import { maakTraining } from "../ui/training.js";
import { missiebord } from "./kamp/missies.js";
import { moves } from "./kamp/moves.js";
import { aankomst } from "./kamp/aankomst.js";
import { herinner } from "./kamp/herinnering.js";
import { bijnaam } from "../spel/keuzes.js";

// Alles staat in beeld (ook op een telefoon): de vaste indeling van ui/onderdelen.js, met
// training en restaurant als paneel aan de kant waar je strijder niet staat.
registreer("kamp", (id = null) => {
  const G = GEBIED[id && GEBIED[id]?.kamp && GEBIED[id].open(save) ? id : kampVan(save)], K = G.kamp;
  save.plek = G.id;
  const { wrap, stage, scherm, ui } = podium(K.bg);
  S.sfeer(K.sfeer);
  const f = figuur(stage, lookSpeler(), K.x, 28), figs = [f];
  startLoop(() => figs);
  const WK = WINKELS[G.id] ?? {};
  const kant = K.x < 320 ? "rechts" : "links";
  const bord = missiebord(G);
  let open = null, P = null;

  // houten bordjes in het kamp
  const borden = {
    smid: bordje(stage, WK.smid?.bord ?? "SMID", K.borden.smid, () => kies("smid"), { icoon: "hamer", toets: "h" }),
    kleermaker: bordje(stage, WK.kleermaker?.bord ?? "KLEERMAAKSTER", K.borden.kleermaker, () => kies("kleermaker"), { icoon: "schaar", toets: "n" }),
    restaurant: K.borden.restaurant ? bordje(stage, WK.restaurant?.bord ?? "RESTAURANT", K.borden.restaurant, () => kies("restaurant")) : null,
    training: bordje(stage, "TRAINING", K.borden.training, () => kies("training"), { toets: "t" }),
  };
  if (borden.restaurant) borden.restaurant.classList.add("dicht");
  // staand (telefoon rechtop) zijn de bordjes piepklein: daar staan dezelfde plekken als grote
  // tegels onder het beeld (in landschap verborgen, zie .plekken in ui/css/staand.css)
  // winkels tonen hun interieur; training en restaurant een uitsnede van het kamp rond hun bordje
  const rond = (doel) => { if (K.beeld?.[doel]) return K.beeld[doel]; const [x, y] = K.borden[doel]; return [x + 40, y + 60]; };
  const plekTegel = (doel, naam, sub, aan = false) => {
    const w = WK[doel] ?? {}, binnen = w.verkoper && w.bg;
    return tegel(naam, () => kies(doel), { beeld: binnen ? w.bg : K.bg, focus: binnen ? null : rond(doel), sub, aan, dicht: doel === "restaurant", toets: { smid: "h", kleermaker: "n", training: "t" }[doel] });
  };
  const puntTekst = () => { const n = vrijePunten(save); return n ? ` · ${n} ${n === 1 ? "punt" : "punten"} vrij` : ""; };
  const rij = plekken();
  const tekenPlekken = () => rij.vul(
    WK.smid?.verkoper && plekTegel("smid", WK.smid.titel, VERKOPERS[WK.smid.verkoper]?.naam),
    WK.kleermaker?.verkoper && plekTegel("kleermaker", WK.kleermaker.titel, VERKOPERS[WK.kleermaker.verkoper]?.naam),
    plekTegel("training", "TRAINING", `Level ${levelNu(save)}${puntTekst()}`, open === "training"),
    bord.open() && tegel("MISSIEBORD", () => kies("missies"), { beeld: K.bg, focus: rond("training"), sub: bord.sub(), aan: open === "missies", toets: "b" }),
    K.borden.restaurant && plekTegel("restaurant", WK.restaurant?.titel ?? "RESTAURANT", "Komt nog"));
  ui.paneel.append(rij);
  const fxK = (tekst, kleur, x = f.x, y = GROND - 190) => zweef(stage, x, y, tekst, kleur, 1400);
  // vaste indeling (ui/onderdelen.js): linksboven waar je bent en je geld, rechtsboven je strijder
  // en het menu, onderin wat je hier kunt doen
  const tekenKop = () => zet(ui.links, titelbord(K.naam(save), `${bijnaam(save)} · Level ${levelNu(save)} · ${save.winst} gewonnen · ${save.verlies} verloren`), geld(save));
  tekenKop();
  // de knoppen over jezelf: liggend rechtsboven, staand onderin (daar is de balk bovenin te smal)
  const overMij = (staand) => [
    ranglijstOpen(save) ? knop("Ranglijst", () => ga("ranglijst", "kamp"), { icoon: "lauwer", stapel: true, titel: "Ranglijst: de andere Batavieren", toets: staand ? null : "l" }) : null,
    knop("Vrienden", () => ga("vrienden", "kamp"), { icoon: "vrienden", stapel: true, klas: `vriendknop${wachtend() ? " tip" : ""}`, titel: "Vrienden: wie is er online, berichten, en samen vechten", toets: staand ? null : "f" }),
    knop("Clan", () => ga("clan", "kamp"), { icoon: "vaandel", stapel: true, klas: `clanknop${clanWacht() ? " tip" : ""}`, titel: "Je clan: samen een dorp bouwen", toets: staand ? null : "g" }),
    knop("Strijder", () => toonStrijder(scherm, save), { icoon: "gezicht", stapel: true, titel: "Jouw strijder: alle getallen en je uitrusting", toets: staand ? null : "j" }),
  ].filter(Boolean).map((k) => (staand ? alleenStaand(k) : (k.classList.add("liggend"), k)));
  ui.rechts.prepend(...overMij(false));
  bijVertrek(bijWachtend((n) => { for (const k of scherm.querySelectorAll(".vriendknop")) k.classList.toggle("tip", !!n); for (const k of scherm.querySelectorAll(".clanknop")) k.classList.toggle("tip", !!clanWacht()); }));
  vulMet(app(), wrap);

  function kies(doel) {
    if (doel === "kaart") return ga("reis");
    if (doel === "smid" || doel === "kleermaker") return WK[doel]?.verkoper ? ga("winkel", G.id, doel) : null;
    if (doel === "restaurant") { const [x, y] = K.borden.restaurant; S.speel("ritsel", { vol: 0.5 }); fxK("GESLOTEN", "grijs", x, y - 10); }
    open = open === doel ? null : doel; teken();
  }
  function tekenBalk() {
    const n = G.volgende(save), volgende = n != null ? G.tegen(save, n) : null, vrij = G.vrijOpen(save) ? vrijTegen(save, G) : null;
    zet(ui.onder,
      volgende ? knop(volgende.baas ? "Baas" : "Verhaal", () => ga("gevecht", G.id, n), { hoofd: true, icoon: "zwaard", stapel: true, titel: `${volgende.baas ? "Baas" : "Verhaal"}: ${volgende.naam}`, toets: "enter" }) : null,
      vrij ? knop("Vrij spel", () => ga("gevecht", G.id, "vrij"), { hoofd: !volgende, icoon: "beker", stapel: true, titel: `Vrij spel: ${vrij.naam} (${vrij.beloning} sestertii)`, toets: volgende ? "v" : "v enter" }) : null,
      knop("Training", () => kies("training"), { icoon: "vuist", stapel: true, aan: open === "training", klas: `liggend${vrijePunten(save) ? " tip" : ""}`, titel: `Training: level ${levelNu(save)}${puntTekst()}`, toets: "t" }),
      bord.open() ? knop("Missies", () => kies("missies"), { icoon: "rol", stapel: true, aan: open === "missies", klas: "liggend", titel: `Missiebord: ${bord.sub()}`, toets: "b" }) : null,
      knop("Uitrusting", () => ga("uitrusting", G.id), { icoon: "helm", stapel: true, titel: "Uitrusting: al je spullen", toets: "i" }),
      knop("Kisten", () => ga("kisten", G.id), { icoon: "kist", stapel: true, klas: save.kisten.length ? "tip" : "", titel: save.kisten.length ? `Kisten: ${save.kisten.length} om te openen` : "Kisten: hoe je ze verdient", toets: "c" }),
      knop("Uiterlijk", () => ga("maker"), { icoon: "schaar", stapel: true, titel: "Uiterlijk: je haar, je lijf en je naam", toets: "u" }),
      knop("Kaart", () => ga("reis"), { icoon: "kaart", stapel: true, titel: "Kaart", toets: "k" }),
      ...overMij(true));
  }
  function teken() {
    for (const [k, b] of Object.entries(borden)) b?.classList.toggle("on", k === open);
    tekenBalk(); tekenPlekken();
    if (P?.voor !== open) { P?.weg(); P = null; }    // hetzelfde paneel blijft staan (en gescrold)
    if (!open) return;
    P ??= Object.assign(zijpaneel(scherm, { kant, sluit: () => { open = null; teken(); } }), { voor: open });
    if (open === "training") return tekenTraining();
    if (open === "missies") return bord.teken(P);
    if (open === "restaurant") {
      P.kop(`${WK.restaurant?.titel ?? "HET RESTAURANT"} · GESLOTEN`);
      P.vul(kader(null, uitlegregel(WK.restaurant?.dicht ?? "Hier kun je later eten.")));
    }
  }

  // Je level, en je punten verdelen over de stats (ui/training.js); daaronder je moves
  function tekenTraining() {
    P.training ??= maakTraining(P, { save, extra: () => moves(tekenTraining), klaar: () => { wisselLook(f, lookSpeler()); tekenKop(); tekenBalk(); tekenPlekken(); } });
    P.training.teken();
  }
  teken();
  // de eerste keer hier: het gebied vertelt hoe je aankomt (gebied.aankomst), daarna het kamp
  save.gezien ??= {};
  if (G.aankomst && !save.gezien[G.id]) aankomst({ G, stage, scherm, ui, f, figs, borden });
  else herinner(scherm, G.id, tekenKop);
});
