// Karaktermaker: naam, lichaam, haar en baard. In de proloog is het je spiegelbeeld in het water.
import { el, rnd, app } from "../kern/dom.js";
import { registreer, ga, bijVertrek } from "../kern/schermen.js";
import { save, bewaar, nieuweSave } from "../kern/opslag.js";
import { lookVan } from "../kern/podium.js";
import { SKINS, LENGTE, BUIK, SCHOUDERS, HAIRCOLORS, LAYERS, POSES, buildFigure, applyPose, makeRenderer, cm } from "../spel/figuur.js";
import { vulAan, uitrustingLook } from "../spel/winkel.js";
import { PROLOOG } from "../data/verhaal.js";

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
  const bouw = () => { rig = buildFigure(lookVan(ch, kleding ? uitrustingLook(save?.aan ?? standaard.aan, save?.verf ?? standaard.verf) : {})); applyPose(rig, POSES.staan); bord.textContent = (ch.naam || "?").toUpperCase(); };
  canvas.onpointerdown = (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = (e) => { if (drag !== null) { yaw += (e.clientX - drag) * 0.8; drag = e.clientX; } };
  canvas.onpointerup = () => (drag = null);

  const sec = (t, ...k) => el("div", { className: "sec" }, el("b", { textContent: t.toUpperCase() }), ...k);
  const keuzes = (lijst, key, label) => el("div", { className: "chips" }, ...lijst.map((v, i) => { const id = v.id ?? i; return el("button", { textContent: label(v), className: ch[key] === id ? "on" : "", onclick: () => { ch[key] = id; teken(); } }); }));
  const stalen = (kleuren, key) => el("div", { className: "chips" }, ...kleuren.map((c, i) => { const b = el("button", { className: "sw" + (ch[key] === i ? " on" : ""), title: `Kleur ${i + 1}`, onclick: () => { ch[key] = i; teken(); } }); b.style.background = c; return b; }));
  let tab = "lichaam";
  const panel = el("div", { className: "panel" });
  function teken() {
    const naam = el("input", { className: "naam", value: ch.naam, maxLength: 16, placeholder: "Naam", oninput: () => { ch.naam = naam.value.trim(); bord.textContent = (ch.naam || "?").toUpperCase(); } });
    const tabs = el("div", { className: "tabs" }, ...[["lichaam", "Lichaam"], ["haar", "Haar & baard"]].map(([id, t]) => el("button", { textContent: t, className: tab === id ? "on" : "", onclick: () => { tab = id; teken(); } })));
    const kapsels = Object.entries(LAYERS.haar.items).map(([id, it]) => ({ id, naam: it.naam }));
    const baarden = Object.entries(LAYERS.baard.items).map(([id, it]) => ({ id, naam: it.naam }));
    const inhoud = tab === "lichaam"
      ? [sec("Huidskleur", stalen(SKINS, "huid")), sec("Lengte", keuzes(LENGTE, "lengte", (o) => `${o.naam} · ${cm(o.height)} cm`)), sec("Buik", keuzes(BUIK, "buik", (o) => o.naam)), sec("Schouders", keuzes(SCHOUDERS, "schouders", (o) => o.naam))]
      : [sec("Kapsel", keuzes(kapsels, "kapsel", (o) => o.naam)), sec("Haarkleur", stalen(HAIRCOLORS, "haarkleur")), sec("Baard", keuzes(baarden, "baard", (o) => o.naam))];
    panel.replaceChildren(...[P ? el("p", { className: "spiegel", textContent: PROLOOG.spiegel }) : null, sec("Naam", naam), tabs, ...inhoud,
      el("div", { className: "row makeracties" },
        el("button", { className: "hoofd", textContent: P ? "Dit ben ik" : "Klaar ⚔", onclick: klaar }),
        el("button", { textContent: "🎲 Willekeurig", onclick: () => { Object.assign(ch, { huid: rnd(10), lengte: rnd(3), buik: rnd(3), schouders: rnd(3), kapsel: kapsels[rnd(kapsels.length)].id, haarkleur: rnd(HAIRCOLORS.length), baard: baarden[rnd(baarden.length)].id }); teken(); } }),
        P ? null : el("button", { textContent: kleding ? "Zonder kleding" : "Met uitrusting", onclick: () => { kleding = !kleding; teken(); } }),
        save?.ch && !P ? el("button", { textContent: "Annuleren", onclick: () => ga("kamp") }) : null)].filter(Boolean));
    bouw();
  }
  function klaar() {
    if (!ch.naam) ch.naam = NAMEN[rnd(NAMEN.length)];
    if (P) { nieuweSave(ch); bewaar(); return ga("gevecht", "woud", 0); }
    save.ch = ch; bewaar(); ga("kamp");
  }
  teken();
  app().replaceChildren(el("div", { className: "maker" }, preview, panel));
  let id;
  const tick = () => { if (drag === null) yaw += 0.8; MR.draw(rig.root, canvas, yaw); id = requestAnimationFrame(tick); };
  tick();
  bijVertrek(() => cancelAnimationFrame(id));
});
