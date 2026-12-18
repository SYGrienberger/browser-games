// Het kamp van een gebied: houten bordjes naar de smid en de kleermaakster (die hebben elk een
// eigen winkel met een verkoper: schermen/winkel.js), het restaurant (nog dicht) en de training.
// Elk gebied heeft zijn eigen kamp (gebied.kamp: achtergrond, plek van de bordjes, naam).
import { el, esc, app } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save, bewaar } from "../kern/opslag.js";
import { podium, figuur, startLoop, naarPose, loop_, lookSpeler, GROND } from "../kern/podium.js";
import { verteller } from "../kern/verteller.js";
import { TRAINING, trainPrijs, vechtwaarden, kapot, ITEM } from "../spel/winkel.js";
import { GEBIED, kampVan } from "../data/gebieden.js";
import { WINKELS } from "../data/winkels.js";
import { vrijTegen } from "../data/vrijspel.js";
import { zijpaneel, bordje, zweef, knop } from "../ui/onderdelen.js";
import { toonStrijder } from "../ui/strijder.js";
import * as S from "../kern/geluid.js";

// Alles staat in beeld (ook op een telefoon): onderin de knoppen, training en restaurant als
// paneel aan de kant waar je strijder niet staat.
registreer("kamp", (id = null) => {
  const G = GEBIED[id && GEBIED[id]?.kamp && GEBIED[id].open(save) ? id : kampVan(save)], K = G.kamp;
  save.plek = G.id;
  const { wrap, stage, scherm } = podium(K.bg);
  S.sfeer(K.sfeer);
  const f = figuur(stage, lookSpeler(), K.x, 28), figs = [f];
  startLoop(() => figs);
  const WK = WINKELS[G.id] ?? {};
  const kant = K.x < 320 ? "rechts" : "links";
  let open = null, P = null;

  // houten bordjes in het kamp
  const borden = {
    smid: bordje(stage, WK.smid?.bord ?? "SMID", K.borden.smid, () => kies("smid")),
    kleermaker: bordje(stage, WK.kleermaker?.bord ?? "KLEERMAAKSTER", K.borden.kleermaker, () => kies("kleermaker")),
    restaurant: K.borden.restaurant ? bordje(stage, WK.restaurant?.bord ?? "RESTAURANT", K.borden.restaurant, () => kies("restaurant")) : null,
    training: bordje(stage, "TRAINING", K.borden.training, () => kies("training")),
  };
  if (borden.restaurant) borden.restaurant.classList.add("dicht");
  stage.append(el("div", { className: "kampnaam", textContent: K.naam(save) }));
  const fxK = (tekst, kleur, x = f.x, y = GROND - 190) => zweef(stage, x, y, tekst, kleur, 1400);
  const hud = el("div", { className: "kamphud" }), balk = el("div", { className: "actiebalk" });
  scherm.append(hud, balk); scherm.classList.add("met-balk");
  app().replaceChildren(wrap);

  function kies(doel) {
    if (doel === "kaart") return ga("reis");
    if (doel === "smid" || doel === "kleermaker") return WK[doel]?.verkoper ? ga("winkel", G.id, doel) : null;
    if (doel === "restaurant") { const [x, y] = K.borden.restaurant; S.speel("ritsel", { vol: 0.5 }); fxK("GESLOTEN", "grijs", x, y - 10); }
    open = open === doel ? null : doel; teken();
  }
  function tekenBalk() {
    const n = G.volgende(save), volgende = n != null ? G.tegen(save, n) : null, vrij = G.vrijOpen(save) ? vrijTegen(save, G) : null;
    const stuk = Object.values(save.aan).filter((id) => kapot(save, id)).map((id) => ITEM[id].naam.toLowerCase());
    hud.innerHTML = `<b>${save.goud}</b> sestertii<small>${save.winst} gewonnen · ${save.verlies} verloren</small>${stuk.length ? `<em>Kapot: ${esc(stuk.join(", "))}. Naar de smid!</em>` : ""}`;
    balk.replaceChildren(...[
      volgende ? knop(`⚔ ${volgende.baas ? "Baas" : "Verhaal"}: ${volgende.naam}`, () => ga("gevecht", G.id, n), { hoofd: true }) : null,
      vrij ? knop(`♾ Vrij spel · ${vrij.beloning}`, () => ga("gevecht", G.id, "vrij"), { hoofd: !volgende, titel: vrij.naam }) : null,
      knop("📜 Strijder", () => toonStrijder(scherm, save), { titel: "Al je getallen en je uitrusting" }),
      knop("Training", () => kies("training"), { klas: open === "training" ? "on" : "" }),
      knop("Uiterlijk", () => ga("maker")), knop("🗺 Kaart", () => ga("reis")), knop("☰", () => ga("meer", "kamp"), { titel: "Meer" })].filter(Boolean));
  }
  function teken() {
    for (const [k, b] of Object.entries(borden)) b?.classList.toggle("on", k === open);
    tekenBalk();
    if (P?.voor !== open) { P?.weg(); P = null; }    // hetzelfde paneel blijft staan (en gescrold)
    if (!open) return;
    P ??= Object.assign(zijpaneel(scherm, { kant, sluit: () => { open = null; teken(); } }), { voor: open });
    if (open === "training") return tekenTraining();
    if (open === "restaurant") {
      P.kop(`${WK.restaurant?.titel ?? "HET RESTAURANT"} · GESLOTEN`);
      P.vul(el("div", { className: "dichtbord" }, el("p", { textContent: WK.restaurant?.dicht ?? "Hier kun je later eten." })));
    }
  }

  function tekenTraining() {
    const nu = vechtwaarden(save);
    P.kop("TRAINING", el("span", { className: "zpgeld", textContent: `${save.goud} sestertii` }));
    P.vul(el("div", { className: "hint", textContent: "Elke training wordt iets duurder. Je sterker maken blijft voor altijd." }),
      ...TRAINING.map((t) => {
        const niveau = save.training[t.id] ?? 0, prijs = trainPrijs(niveau);
        return el("div", { className: "train" },
          el("div", {}, el("div", { className: "inaam", textContent: `${t.naam} · niveau ${niveau}` }), el("div", { className: "itekst", textContent: `${t.tekst}. Nu ${nu[t.stat]}, wordt ${nu[t.stat] + t.per}.` })),
          el("button", { className: "hoofd", disabled: save.goud < prijs, textContent: `Trainen · ${prijs}`, onclick: () => train(t, prijs) }));
      }));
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
  // de eerste keer hier: het gebied vertelt hoe je aankomt (gebied.aankomst), daarna het kamp
  save.gezien ??= {};
  if (G.aankomst && !save.gezien[G.id]) aankomst();
  async function aankomst() {
    scherm.classList.add("verhaalt");
    const V = verteller(stage, scherm);
    const overslaan = el("button", { className: "overslaan", textContent: "Overslaan ⏭", onclick: () => { V.slaOver(); overslaan.remove(); } });
    stage.append(overslaan);
    let af = false;
    const klaar = () => {
      if (af) return; af = true;
      V.stop(); V.weg(); overslaan.remove(); scherm.classList.remove("verhaalt");
      for (const x of figs.splice(1)) { x.canvas.remove(); x.schaduw.remove(); }
      f.x = K.x; f.yaw = 28; naarPose(f, "staan", 200);
      for (const b of Object.values(borden)) b?.classList.remove("on");
      save.gezien[G.id] = true; bewaar();
    };
    f.x = -60;
    const ctx = {
      V, f, stage, save,
      // lopen; na Overslaan staat iedereen meteen op zijn plek
      loop: (fig, x, ms) => (V.vlug ? Promise.resolve((fig.x = x)) : loop_(fig, x, ms)),
      figuur: (look, x, yaw) => { const n = figuur(stage, look, x, yaw); figs.push(n); return n; },
      wijs: (lijst) => { for (const [k, b] of Object.entries(borden)) b?.classList.toggle("on", lijst.includes(k)); },
    };
    await G.aankomst(ctx);
    klaar();
  }
});
