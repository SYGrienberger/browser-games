// Het kamp van een gebied: houten bordjes naar de smid en de kleermaakster (die hebben elk een
// eigen winkel met een verkoper: schermen/winkel.js), het restaurant (nog dicht) en de training.
// Elk gebied heeft zijn eigen kamp (gebied.kamp: achtergrond, plek van de bordjes, naam).
import { el, esc, app } from "../kern/dom.js";
import { registreer, ga } from "../kern/schermen.js";
import { save, bewaar } from "../kern/opslag.js";
import { podium, figuur, startLoop, naarPose, lookSpeler, GROND } from "../kern/podium.js";
import { WAPENS, bescherming } from "../spel/regels.js";
import { TRAINING, trainPrijs, vechtwaarden, heelAan, kapot } from "../spel/winkel.js";
import { GEBIED, kampVan } from "../data/gebieden.js";
import { WINKELS } from "../data/winkels.js";
import { vrijTegen } from "../data/vrijspel.js";
import * as S from "../kern/geluid.js";

registreer("kamp", (id = null) => {
  const G = GEBIED[id && GEBIED[id]?.kamp && GEBIED[id].open(save) ? id : kampVan(save)], K = G.kamp;
  save.plek = G.id;
  const { wrap, stage } = podium(K.bg);
  S.sfeer(K.sfeer);
  const f = figuur(stage, lookSpeler(), K.x, 28);
  startLoop(() => [f]);
  const WK = WINKELS[G.id] ?? {};
  let open = null;

  // houten bordjes in het kamp
  const bord = (tekst, [x, y], doel) => { const b = el("button", { className: "bord", textContent: tekst, onclick: () => kies(doel) }); b.style.left = `${x}px`; b.style.top = `${y}px`; stage.append(b); return b; };
  const borden = {
    smid: bord(WK.smid?.bord ?? "SMID", K.borden.smid, "smid"),
    kleermaker: bord(WK.kleermaker?.bord ?? "KLEERMAAKSTER", K.borden.kleermaker, "kleermaker"),
    restaurant: K.borden.restaurant ? bord(WK.restaurant?.bord ?? "RESTAURANT", K.borden.restaurant, "restaurant") : null,
    training: bord("TRAINING", K.borden.training, "training"),
    kaart: bord("KAART →", [560, 318], "kaart"),
  };
  if (borden.restaurant) borden.restaurant.classList.add("dicht");
  const naam = el("div", { className: "kampnaam", textContent: K.naam(save) });
  stage.append(naam);
  const fxK = (tekst, kleur, x = f.x, y = GROND - 190) => { const e = el("div", { className: `fx ${kleur}`, textContent: tekst }); e.style.left = `${x}px`; e.style.top = `${y}px`; stage.append(e); setTimeout(() => e.remove(), 1400); };

  const info = el("div", { className: "kaartk" }), paneel = el("div", { className: "panel winkel" });
  app().replaceChildren(wrap, el("div", { className: "kampgrid" }, info, paneel));

  function kies(doel) {
    if (doel === "kaart") return ga("reis");
    if (doel === "smid" || doel === "kleermaker") return WK[doel]?.verkoper ? ga("winkel", G.id, doel) : null;
    if (doel === "restaurant") { const [x, y] = K.borden.restaurant; S.speel("ritsel", { vol: 0.5 }); fxK("GESLOTEN", "grijs", x, y - 10); open = "restaurant"; return teken(); }
    open = doel; teken();
    paneel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function tekenInfo() {
    const n = G.volgende(save), volgende = n != null ? G.tegen(save, n) : null, vrij = G.vrijOpen(save) ? vrijTegen(save, G) : null;
    const nu = vechtwaarden(save, heelAan(save)), stuk = ["pantser", "helm"].filter((s) => kapot(save, save.aan[s]));
    info.innerHTML = `<b>${esc(save.ch.naam)}</b><table>
      <tr><td>Leven</td><td>${nu.hp}</td></tr><tr><td>Uithouding</td><td>${nu.sta}</td></tr><tr><td>Kracht</td><td>${nu.kracht}</td></tr>
      <tr><td>Behendigheid</td><td>${nu.beh}</td></tr><tr><td>Charisma</td><td>${nu.charisma}</td></tr><tr><td>Bescherming</td><td>${bescherming(nu.stukken)}</td></tr>
      <tr><td>Wapen</td><td>${WAPENS[nu.wapen].naam} (${WAPENS[nu.wapen].bereik === 2 ? "lang" : "kort"})</td></tr>
      <tr><td>Schild</td><td>blokt ${Math.round((1 - nu.blok) * 100)}%</td></tr></table>
      ${stuk.length ? `<div class="kapotmelding">Je ${stuk.map((s) => (s === "helm" ? "helm" : "pantser")).join(" en ")} is kapot. Laat het repareren bij de smid.</div>` : ""}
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
    for (const [k, b] of Object.entries(borden)) b?.classList.toggle("on", k === open);
    tekenInfo();
    if (open === "training") return tekenTraining();
    const knop = (doel, tekst) => el("button", { textContent: tekst, onclick: () => kies(doel) });
    const dicht = open === "restaurant" ? el("div", { className: "dichtbord" }, el("b", { textContent: `${WK.restaurant?.titel ?? "HET RESTAURANT"} · GESLOTEN` }), el("p", { textContent: WK.restaurant?.dicht ?? "Hier kun je later eten." })) : null;
    paneel.replaceChildren(el("div", { className: "welkom" },
      el("b", { textContent: K.kop }),
      el("p", { textContent: `Klik op een bordje om naar binnen te gaan. Bij ${WK.smid?.titel ? `de ${WK.smid.bord.toLowerCase()}` : "de smid"} koop je wapens, schilden, pantser en helmen, en laat je kapot pantser repareren. De kleermaakster heeft kleding, mantels en sieraden, en verft alles in jouw kleuren. Bij de training word je sterker.` }),
      dicht,
      el("div", { className: "row" }, knop("smid", WK.smid?.bord === "SMID" ? "Smid" : "Wapensmid"), knop("kleermaker", "Kleermaakster"), knop("training", "Training"), WK.restaurant ? knop("restaurant", WK.restaurant.bord[0] + WK.restaurant.bord.slice(1).toLowerCase()) : null, knop("kaart", "🗺 Kaart"))));
  }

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
