// Karaktermaker: naam, lichaam, gezicht, haar en baard. In de proloog is het je spiegelbeeld in het water.
import { el, rnd, app, vulMet } from "../kern/dom.js";
import { registreer, ga, bijVertrek } from "../kern/schermen.js";
import { save, bewaar, nieuweSave } from "../kern/opslag.js";
import { lookVan } from "../kern/podium.js";
import { LENGTE, LAYERS, POSES, buildFigure, applyPose, makeRenderer, cm } from "../spel/figuur.js";
import { UITERLIJK, kapselOpen, willekeurig } from "../spel/uiterlijk.js";
import { vulAan, lookUitrusting } from "../spel/winkel.js";
import { PROLOOG } from "../data/verhaal.js";
import { kopbalk } from "../ui/kopbalk.js";
import { knop, keuzes as kiesUit, stalen as kleurUit, tabs as tabbladen, invoer } from "../ui/onderdelen.js";

export const NAMEN = ["Brinno", "Civilis", "Verax", "Flavus", "Gannascus", "Chariovalda", "Hrodo", "Hulda", "Wigbert", "Sjoerd"];
export const nieuwKarakter = () => ({ naam: NAMEN[rnd(NAMEN.length)], huid: 2, lengte: 1, buik: 1, schouders: 1, kapsel: "knot", haarkleur: 3, baard: "kort" });

let heel, dichtbij;
// opts: { proloog } of { vanaf }: het scherm waar je terugkomt
registreer("maker", (opts = {}) => {
  const P = !!opts.proloog, naar = opts.vanaf ?? "kamp";
  const ch = structuredClone((!P && save?.ch) || nieuwKarakter());
  heel ??= makeRenderer(240, 174, 2.76, 1.25);     // zelfde schaal als op het podium, met ruimte boven het hoofd
  dichtbij ??= makeRenderer(120, 87, 1.38, 1.38);   // bij gezicht en haar: twee keer zo dichtbij
  let yaw = 25, drag = null, kleding = !P, rig;
  const canvas = el("canvas", { title: "Sleep om te draaien" }), bord = el("div", { className: "naambord" });
  const preview = el("div", { className: P ? "preview bos" : "preview" }, bord, el("div", { className: "shadow" }), canvas);
  const standaard = vulAan({});
  const bouw = () => {
    const uit = kleding ? { ...lookUitrusting(save ?? standaard) } : {}, kop = tab !== "lichaam";
    if (kop) for (const slot of ["helm", "wapen", "schild", "afstand"]) delete uit[slot];   // anders zie je niet wat je kiest
    preview.classList.toggle("dichtbij", kop);
    rig = buildFigure(lookVan(ch, uit)); rig.hoog = kop ? 1.58 * (1 - LENGTE[ch.lengte ?? 1].height) : 0;
    applyPose(rig, kop ? { ...POSES.staan, R: [-6, 10, -14, 0], L: [-4, 10, -18, 0] } : POSES.staan); bord.textContent = (ch.naam || "?").toUpperCase();
  };
  canvas.onpointerdown = (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = (e) => { if (drag !== null) { yaw += (e.clientX - drag) * 0.8; drag = e.clientX; } };
  canvas.onpointerup = canvas.onpointercancel = () => (drag = null);

  const sec = (t, ...k) => el("div", { className: "sec" }, el("b", { textContent: t.toUpperCase() }), ...k);
  const kies = (key) => (id) => { ch[key] = id; teken(); };
  // Een kapsel dat nog dicht is, staat er grijs bij met wat je ervoor moet doen.
  const kapsels = Object.entries(LAYERS.haar.items).filter(([id, it]) => kapselOpen(it, save) || id === ch.kapsel || it.slot.tekst)
    .map(([id, it]) => ({ id, tekst: it.naam, dicht: id !== ch.kapsel && !kapselOpen(it, save), titel: it.slot?.tekst }));
  const deel = (u) => {
    const nu = ch[u.veld] ?? u.standaard(ch);
    if (u.kleuren) return sec(u.naam, kleurUit(u.kleuren, nu, kies(u.veld)));
    const lijst = u.veld === "kapsel" ? kapsels : u.keuzes.map(({ id, naam }) => [id, u.veld === "lengte" ? `${naam} · ${cm(LENGTE[id].height)} cm` : naam]);
    return sec(u.naam, kiesUit(lijst, nu, kies(u.veld)));
  };
  let tab = "lichaam";
  const panel = el("div", { className: "panel" });
  function teken() {
    const naam = invoer("Naam", "naam", { value: ch.naam, maxLength: 16, oninput: () => { ch.naam = naam.value.trim(); bord.textContent = (ch.naam || "?").toUpperCase(); } });
    const tabs = tabbladen([["lichaam", "Lichaam"], ["gezicht", "Gezicht"], ["haar", "Haar & baard"]], tab, (t) => { tab = t; if (t === "gezicht") yaw = 10; teken(); });
    const inhoud = UITERLIJK.filter((u) => u.tab === tab).map(deel);
    vulMet(panel, P ? el("p", { className: "spiegel", textContent: PROLOOG.spiegel }) : null, sec("Naam", naam), tabs, ...inhoud,
      el("div", { className: "row makeracties" },
        knop(P ? "Dit ben ik" : "Klaar", klaar, { hoofd: true, icoon: "zwaard", toets: "enter" }),
        knop("Willekeurig", () => { Object.assign(ch, willekeurig(rnd, save)); teken(); }, { icoon: "dobbel", stapel: true, titel: "Kies een willekeurig uiterlijk", toets: "r" }),
        P ? null : knop(kleding ? "Kleren uit" : "Kleren aan", () => { kleding = !kleding; teken(); }, { icoon: "boven", stapel: true, aan: !kleding, titel: kleding ? "Zonder kleding bekijken" : "Met uitrusting bekijken", toets: "k" }),
        save?.ch && !P ? knop("Annuleren", () => ga(naar), { klas: "annuleer", toets: "backspace" }) : null));
    bouw();
  }
  function klaar() {
    if (!ch.naam) ch.naam = NAMEN[rnd(NAMEN.length)];
    if (P) { nieuweSave(ch); bewaar(); return ga("gevecht", "woud", 0); }
    save.ch = ch; bewaar(); ga(naar);
  }
  teken();
  const terug = () => ga(P ? "titel" : save?.ch ? naar : "titel");
  vulMet(app(), el("div", { className: "maker" }, kopbalk({ terug, titel: P ? "WIE BEN JIJ?" : "UITERLIJK", metGeld: !P }), preview, panel));
  let id;
  const tick = () => {   // hij staat stil terwijl je kiest; draaien doe je zelf, door te slepen
    rig.root.position.y = rig.hoog; (tab === "lichaam" ? heel : dichtbij).draw(rig.root, canvas, yaw); id = requestAnimationFrame(tick); };
  tick();
  bijVertrek(() => cancelAnimationFrame(id));
});
