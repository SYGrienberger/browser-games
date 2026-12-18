// De bouwstenen van de UI. Elk scherm op het podium gebruikt dezelfde vaste plekken (zones) en
// dezelfde onderdelen, zodat alles er hetzelfde uitziet, op een telefoon in beeld past en een
// nieuw scherm weinig werk is.
//
//   ┌ links: terug, titelbord, geld …                       rechts: strijder, menu ☰ ┐
//   │ paneel (links of rechts van je strijder)                          rail (afdelingen) │
//   └ onder: de actiebalk met grote knoppen                                               ┘
//
// podium() maakt de zones (ui.links, ui.rechts, ui.rail, ui.onder, ui.paneel); een scherm vult
// ze met zet(zone, …onderdelen). Alles schaalt met de hoogte van het scherm (ui/ui.css: --knop),
// zodat knoppen op een telefoon groot genoeg zijn om met je duim te raken.
import { el } from "../kern/dom.js";
import { bijBewaren } from "../kern/opslag.js";
import { bijVertrek } from "../kern/schermen.js";
import { icoon } from "./pixel.js";

export { icoon };

// ------------------------------------------------------------------ indeling

export function indeling(scherm) {
  const zone = (k) => el("div", { className: `zone ${k}` });
  const Z = { links: zone("links"), rechts: zone("rechts"), paneel: zone("paneel"), rail: zone("rail"), onder: zone("onder") };
  scherm.append(el("div", { className: "ui" }, Z.links, Z.rechts, Z.paneel, Z.rail, Z.onder));
  return Z;
}
// Vervang wat er in een zone staat (null en false worden overgeslagen).
export const zet = (zone, ...kids) => zone.replaceChildren(...kids.flat().filter(Boolean));

// ------------------------------------------------------------------ knoppen

// knop("Training", fn, { icoon: "vuist", hoofd: true, sub: "niveau 3" })
//   icoon zonder tekst geeft een vierkante icoonknop (geef dan wel een titel mee).
export function knop(tekst, onclick, { icoon: ic = null, hoofd = false, klas = "", titel = "", sub = null, uit = false, aan = false } = {}) {
  return el("button", { className: ["knop", hoofd && "hoofd", aan && "on", ic && !tekst && "vierkant", klas].filter(Boolean).join(" "), title: titel || tekst || "", onclick, disabled: uit },
    ic ? icoon(ic, 2) : null,
    tekst ? el("span", {}, tekst, sub ? el("small", { textContent: sub }) : null) : null);
}
export const terugKnop = (onclick, titel = "Terug") => knop("", onclick, { icoon: "terug", titel, klas: "terug" });

// Tabbladen in een paneel of venster: lijst [[id, tekst], …]; kies(id) bij klikken.
export const tabs = (lijst, actief, kies) => el("div", { className: "tabs" }, ...lijst.map(([id, t]) => el("button", { textContent: t, className: id === actief ? "on" : "", onclick: () => kies(id) })));

// De rail: afdelingen onder elkaar met een icoon, rechts in beeld. lijst: [{ id, kort, naam, icoon }]
export const rail = (lijst, actief, kies) => el("nav", { className: "railknoppen" }, ...lijst.map((a) =>
  el("button", { className: a.id === actief ? "on" : "", title: a.naam ?? a.kort, onclick: () => kies(a.id) }, icoon(a.icoon ?? a.id, 2), el("small", { textContent: a.kort }))));

// ------------------------------------------------------------------ bordjes en badges

// Het titelbord linksboven (houten plank met gouden letters).
export const titelbord = (tekst, sub = null) => el("div", { className: "titelbord" }, el("b", { textContent: tekst }), sub ? el("small", { textContent: sub }) : null);

// Je geld: een munt met het bedrag. Werkt zichzelf bij als er iets gekocht of gewonnen wordt
// (bij elke bewaar()) en laat dan kort zien hoeveel erbij of eraf ging.
export function geld(save) {
  const n = el("b", { textContent: save.goud }), e = el("div", { className: "geld", title: "Sestertii" }, icoon("munt", 2), n);
  let nu = save.goud;
  const stop = bijBewaren((s) => {
    if (s.goud === nu) return;
    const d = s.goud - nu; nu = s.goud; n.textContent = nu;
    e.classList.remove("op", "af"); void e.offsetWidth; e.classList.add(d > 0 ? "op" : "af");
    const z = el("i", { className: "delta", textContent: `${d > 0 ? "+" : "−"}${Math.abs(d)}` });
    e.append(z); setTimeout(() => z.remove(), 1200);
  });
  bijVertrek(stop);
  return e;
}
// Een klein label met een kleur: chip("Kapot: kap", "rood")
export const chip = (tekst, kleur = "", titel = "") => el("span", { className: `chip ${kleur}`, textContent: tekst, title: titel });

// Een rij met een balkje: label, waarde 0..1 voor de balk, tekst erachter, uitleg bij hover.
export const balk = (label, v, tekst, uitleg) => el("div", { className: "srij", title: uitleg ?? "" },
  el("span", { textContent: label }), el("i", {}, el("b", { style: `width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%` })), el("em", { textContent: tekst }));

// ------------------------------------------------------------------ panelen en vensters

// Een paneel naast je strijder, met een kop en een inhoud (scrollt alleen als het echt niet past).
// kant: "links" of "rechts". sluit: als je het mag wegklikken (✕). Geeft { el, kop, vul, weg }.
export function zijpaneel(scherm, { kant = "links", titel = "", sluit = null } = {}) {
  const kop = el("div", { className: "zpkop" }), inhoud = el("div", { className: "zpinhoud" });
  const p = el("div", { className: `zijpaneel ${kant}` }, kop, inhoud);
  for (const t of ["click", "pointerdown"]) p.addEventListener(t, (e) => e.stopPropagation());
  const zetKop = (t, ...extra) => kop.replaceChildren(...[el("b", { textContent: t }), ...extra, sluit ? knop("", sluit, { icoon: "sluit", titel: "Sluiten", klas: "zpsluit" }) : null].filter(Boolean));
  zetKop(titel);
  (scherm.querySelector(":scope > .ui > .paneel") ?? scherm).append(p);
  return { el: p, kop: zetKop, vul: (...k) => { const y = inhoud.scrollTop; inhoud.replaceChildren(...k.flat().filter(Boolean)); inhoud.scrollTop = y; }, inhoud, weg: () => p.remove() };
}

// Een venster over het hele beeld (bv. je strijder). Esc of ✕ sluit het; bijSluiten(f) voor opruimen.
export function venster(scherm, titel, ...kids) {
  const opruimen = [];
  const sluit = () => { laag.remove(); removeEventListener("keydown", esc, true); for (const f of opruimen) f(); };
  const esc = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); sluit(); } };
  const laag = el("div", { className: "venster" }, el("div", { className: "zpkop" }, el("b", { textContent: titel }), knop("", sluit, { icoon: "sluit", titel: "Sluiten", klas: "zpsluit" })), ...kids);
  for (const t of ["click", "pointerdown"]) laag.addEventListener(t, (e) => e.stopPropagation());
  addEventListener("keydown", esc, true);
  bijVertrek(() => laag.isConnected && sluit());
  scherm.append(laag);
  return { el: laag, sluit, bijSluiten: (f) => opruimen.push(f) };
}

// ------------------------------------------------------------------ op het podium (podiumpixels)

// Zwevende tekst op het podium (-12, KRITIEK!, +1 KRACHT …).
export function zweef(stage, x, y, tekst, kleur = "geel", ms = 1000) {
  const e = el("div", { className: `fx ${kleur}`, textContent: tekst }); e.style.left = `${x}px`; e.style.top = `${y}px`;
  stage.append(e); setTimeout(() => e.remove(), ms);
}

// Een houten bordje op het podium.
export function bordje(stage, tekst, [x, y], onclick) {
  const b = el("button", { className: "bord", textContent: tekst, onclick }); b.style.left = `${x}px`; b.style.top = `${y}px`; stage.append(b); return b;
}
