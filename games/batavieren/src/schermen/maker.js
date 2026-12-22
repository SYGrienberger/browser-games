// Karaktermaker: naam, lichaam, haar en baard. In de proloog is het je spiegelbeeld in het water.
import { el, rnd, app, vulMet } from "../kern/dom.js";
import { registreer, ga, bijVertrek } from "../kern/schermen.js";
import { save, bewaar, nieuweSave } from "../kern/opslag.js";
import { lookVan } from "../kern/podium.js";
import { SKINS, LENGTE, BUIK, SCHOUDERS, HAIRCOLORS, LAYERS, POSES, buildFigure, applyPose, makeRenderer, cm } from "../spel/figuur.js";
import { vulAan, lookUitrusting } from "../spel/winkel.js";
import { PROLOOG } from "../data/verhaal.js";
import { kopbalk } from "../ui/kopbalk.js";
import { knop, keuzes as kiesUit, stalen as kleurUit, tabs as tabbladen, invoer } from "../ui/onderdelen.js";

export const NAMEN = ["Brinno", "Civilis", "Verax", "Flavus", "Gannascus", "Chariovalda", "Hrodo", "Hulda", "Wigbert", "Sjoerd"];
export const nieuwKarakter = () => ({ naam: NAMEN[rnd(NAMEN.length)], huid: 2, lengte: 1, buik: 1, schouders: 1, kapsel: "knot", haarkleur: 3, baard: "kort" });

registreer("maker", (opts = {}) => {
  const P = !!opts.proloog;
  const ch = structuredClone((!P && save?.ch) || nieuwKarakter());
  const MR = makeRenderer(240, 174, 2.76, 1.25);   // zelfde schaal als op het podium, met ruimte boven het hoofd
  let yaw = 25, drag = null, kleding = !P, rig;
  const canvas = el("canvas"), bord = el("div", { className: "naambord" });
  const preview = el("div", { className: P ? "preview bos" : "preview" }, bord, el("div", { className: "shadow" }), canvas);
  const standaard = vulAan({});
  const bouw = () => { rig = buildFigure(lookVan(ch, kleding ? lookUitrusting(save ?? standaard) : {})); applyPose(rig, POSES.staan); bord.textContent = (ch.naam || "?").toUpperCase(); };
  canvas.onpointerdown = (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = (e) => { if (drag !== null) { yaw += (e.clientX - drag) * 0.8; drag = e.clientX; } };
  canvas.onpointerup = () => (drag = null);

  const sec = (t, ...k) => el("div", { className: "sec" }, el("b", { textContent: t.toUpperCase() }), ...k);
  const kies = (key) => (id) => { ch[key] = id; teken(); };
  const keuzes = (lijst, key, label) => kiesUit(lijst.map((v, i) => [v.id ?? i, label(v)]), ch[key], kies(key));
  const stalen = (kleuren, key) => kleurUit(kleuren, ch[key], kies(key));
  let tab = "lichaam";
  const panel = el("div", { className: "panel" });
  function teken() {
    const naam = invoer("Naam", "naam", { value: ch.naam, maxLength: 16, oninput: () => { ch.naam = naam.value.trim(); bord.textContent = (ch.naam || "?").toUpperCase(); } });
    const tabs = tabbladen([["lichaam", "Lichaam"], ["haar", "Haar & baard"]], tab, (t) => { tab = t; teken(); });
    const kapsels = Object.entries(LAYERS.haar.items).map(([id, it]) => ({ id, naam: it.naam }));
    const baarden = Object.entries(LAYERS.baard.items).map(([id, it]) => ({ id, naam: it.naam }));
    const inhoud = tab === "lichaam"
      ? [sec("Huidskleur", stalen(SKINS, "huid")), sec("Lengte", keuzes(LENGTE, "lengte", (o) => `${o.naam} · ${cm(o.height)} cm`)), sec("Buik", keuzes(BUIK, "buik", (o) => o.naam)), sec("Schouders", keuzes(SCHOUDERS, "schouders", (o) => o.naam))]
      : [sec("Kapsel", keuzes(kapsels, "kapsel", (o) => o.naam)), sec("Haarkleur", stalen(HAIRCOLORS, "haarkleur")), sec("Baard", keuzes(baarden, "baard", (o) => o.naam))];
    vulMet(panel, P ? el("p", { className: "spiegel", textContent: PROLOOG.spiegel }) : null, sec("Naam", naam), tabs, ...inhoud,
      el("div", { className: "row makeracties" },
        knop(P ? "Dit ben ik" : "Klaar", klaar, { hoofd: true, icoon: "zwaard", toets: "enter" }),
        knop("Willekeurig", () => { Object.assign(ch, { huid: rnd(10), lengte: rnd(3), buik: rnd(3), schouders: rnd(3), kapsel: kapsels[rnd(kapsels.length)].id, haarkleur: rnd(HAIRCOLORS.length), baard: baarden[rnd(baarden.length)].id }); teken(); }, { icoon: "dobbel", stapel: true, titel: "Kies een willekeurig uiterlijk", toets: "r" }),
        P ? null : knop(kleding ? "Kleren uit" : "Kleren aan", () => { kleding = !kleding; teken(); }, { icoon: "boven", stapel: true, aan: !kleding, titel: kleding ? "Zonder kleding bekijken" : "Met uitrusting bekijken", toets: "k" }),
        save?.ch && !P ? knop("Annuleren", () => ga("kamp"), { klas: "annuleer", toets: "backspace" }) : null));
    bouw();
  }
  function klaar() {
    if (!ch.naam) ch.naam = NAMEN[rnd(NAMEN.length)];
    if (P) { nieuweSave(ch); bewaar(); return ga("gevecht", "woud", 0); }
    save.ch = ch; bewaar(); ga("kamp");
  }
  teken();
  const terug = () => ga(P ? "titel" : save?.ch ? "kamp" : "titel");
  vulMet(app(), el("div", { className: "maker" }, kopbalk({ terug, titel: P ? "WIE BEN JIJ?" : "UITERLIJK", metGeld: !P }), preview, panel));
  let id;
  const tick = () => { if (drag === null) yaw += 0.8; MR.draw(rig.root, canvas, yaw); id = requestAnimationFrame(tick); };
  tick();
  bijVertrek(() => cancelAnimationFrame(id));
});
