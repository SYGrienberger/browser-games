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
import { metToets } from "../kern/toetsen.js";

export { icoon };

// ------------------------------------------------------------------ indeling

export function indeling(scherm) {
  const zone = (k) => el("div", { className: `zone ${k}` });
  // beeld: een lege plek waar staand het podium komt (onder de balk); podium() meet hem op
  const Z = { links: zone("links"), rechts: zone("rechts"), beeld: zone("beeld"), paneel: zone("paneel"), rail: zone("rail"), onder: zone("onder") };
  scherm.append(el("div", { className: "ui" }, Z.links, Z.rechts, Z.beeld, Z.paneel, Z.rail, Z.onder));
  return Z;
}
// Vervang wat er in een zone staat (null en false worden overgeslagen).
export const zet = (zone, ...kids) => zone.replaceChildren(...kids.flat().filter(Boolean));

// ------------------------------------------------------------------ knoppen

// knop("Training", fn, { icoon: "vuist", hoofd: true, sub: "niveau 3" })
//   icoon zonder tekst geeft een vierkante icoonknop (geef dan wel een titel mee).
// spiegel: het icoon omgedraaid (een pijl naar links wordt een pijl naar rechts)
// toets: een sneltoets ("k", "enter", "backspace"; meer mag: "enter 1"), zie kern/toetsen.js
export function knop(tekst, onclick, { icoon: ic = null, hoofd = false, klas = "", titel = "", sub = null, uit = false, aan = false, spiegel = false, toets = null } = {}) {
  return metToets(el("button", { className: ["knop", hoofd && "hoofd", aan && "on", ic && !tekst && "vierkant", klas].filter(Boolean).join(" "), title: titel || tekst || "", onclick, disabled: uit },
    ic ? icoon(ic, 2, { flip: spiegel }) : null,
    tekst ? el("span", {}, tekst, sub ? el("small", { textContent: sub }) : null) : null), toets);
}
export const terugKnop = (onclick, titel = "Terug") => knop("", onclick, { icoon: "terug", titel, klas: "terug", toets: "backspace" });

// Een rij keuzeknoppen waarvan er één aan staat: lijst [[id, tekst], …] of [{ id, tekst, titel, dicht }]
// (dicht: nog niet te kiezen, met de titel eronder); kies(id) bij klikken. tabs() is hetzelfde, als tabbladen bovenin een paneel of venster.
const alsKeuze = (k) => (Array.isArray(k) ? { id: k[0], tekst: k[1] } : k);
export const keuzes = (lijst, actief, kies, klas = "chips") => el("div", { className: klas }, ...lijst.map(alsKeuze).map(({ id, tekst, titel, dicht = false }) =>
  el("button", { title: titel ?? "", className: id === actief ? "on" : "", disabled: dicht, onclick: () => kies(id) }, tekst, dicht && titel ? el("small", { textContent: titel }) : "")));
export const tabs = (lijst, actief, kies) => keuzes(lijst, actief, kies, "tabs");

// Kleurstalen: vierkantjes in een kleur. waarde(kleur, i) is wat kies() krijgt (standaard de index).
export const stalen = (kleuren, actief, kies, waarde = (c, i) => i) => el("div", { className: "chips" }, ...kleuren.map((c, i) => {
  const w = waarde(c, i), b = el("button", { className: "sw" + (w === actief ? " on" : ""), title: `Kleur ${i + 1}`, onclick: () => kies(w) });
  b.style.background = c; return b;
}));

// Een schuifje aan/uit. lees() geeft de stand, zet(v) verandert hem.
export function schakelaar(lees, zet, titel = "") {
  const s = el("button", { className: "schakel", role: "switch", title: titel, onclick: async () => { await zet(!lees()); bij(); } }, el("i"));
  const bij = () => { s.classList.toggle("aan", !!lees()); s.ariaChecked = String(!!lees()); };
  bij(); return s;
}

// Een rij in een lijst (meer-scherm, ranglijst …): iets ervoor (icoon, plaatje), een titel met een
// regel eronder en iets erachter (pijl, schakelaar, tijd). Met onclick is het een knop.
//   lijstrij({ voor: icoon("rol"), tekst: "Uitleg", sub: "Hoe werkt het?", na: "›", onclick })
export function lijstrij({ voor = null, tekst, sub = null, na = null, onclick = null, klas = "", titel = "", toets = null }) {
  const kids = [voor ? el("span", { className: "voor" }, voor) : null, el("span", { className: "tx" }, el("b", { textContent: tekst }), sub ? el("small", { textContent: sub }) : null), na != null ? el("span", { className: "na" }, na) : null];
  const r = el(onclick ? "button" : "div", { className: `lijstrij ${klas}`.trim(), title: titel, ...(onclick ? { onclick } : {}) }, ...kids);
  return onclick ? metToets(r, toets) : r;
}

// De rail: afdelingen onder elkaar met een icoon, rechts in beeld. lijst: [{ id, kort, naam, icoon }]
// Sneltoetsen 1, 2, 3 … in volgorde.
const cijfer = (i) => (i < 9 ? String(i + 1) : null);
export const rail = (lijst, actief, kies) => el("nav", { className: "railknoppen" }, ...lijst.map((a, i) =>
  metToets(el("button", { className: a.id === actief ? "on" : "", title: a.naam ?? a.kort, ariaLabel: a.naam ?? a.kort, onclick: () => kies(a.id) }, icoon(a.icoon ?? a.id, 2)), cijfer(i))));

// Filterknopjes (alleen een icoon, de naam in de tooltip): lijst [{ id, naam, icoon }]. Ook 1, 2, 3 …
export const filterknoppen = (lijst, actief, kies) => el("nav", { className: "filterknoppen" }, ...lijst.map((f, i) =>
  metToets(el("button", { className: f.id === actief ? "on" : "", title: f.naam, ariaLabel: f.naam, onclick: () => kies(f.id) }, icoon(f.icoon, 2)), cijfer(i))));

// ------------------------------------------------------------------ bordjes en badges

// Het titelbord linksboven (houten plank met gouden letters).
// Een tekst als "NOVIOMAGUS · DE MARKT": in de smalle balk (staand) zie je alleen het eerste deel.
export const titelbord = (tekst, sub = null) => {
  const [kop, ...rest] = String(tekst).split(" · ");
  return el("div", { className: "titelbord" }, el("b", {}, kop, rest.length ? el("span", { className: "tbrest", textContent: ` · ${rest.join(" · ")}` }) : null), sub ? el("small", { textContent: sub }) : null);
};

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

// Een grote tegel naar een plek (winkel, training …): bovenin een beeld, onderin een houten bord met
// de naam en een regel eronder. beeld: url van een achtergrond van 640×360 podiumpixels; focus [x, y]
// en zoom tonen er een uitsnede van (bv. een stukje van het kamp). dicht: met een stempel, maar je
// kunt er wel op tikken.
export function tegel(tekst, onclick, { beeld, focus = null, zoom = 3, sub = "", dicht = false, aan = false, titel = "", toets = null } = {}) {
  const b = el("div", { className: "tbeeld" });
  b.style.backgroundImage = `url("${beeld}")`;
  if (focus) {
    const w = 640 / zoom, h = 360 / zoom, pct = (v, maat, d) => Math.max(0, Math.min(100, ((v - d / 2) / (maat - d)) * 100));
    b.style.backgroundSize = `${zoom * 100}% auto`;
    b.style.backgroundPosition = `${pct(focus[0], 640, w)}% ${pct(focus[1], 360, h)}%`;
  }
  return metToets(el("button", { className: ["tegel", dicht && "dicht", aan && "on"].filter(Boolean).join(" "), title: titel || tekst, onclick },
    b, dicht ? el("i", { className: "tstempel", textContent: "DICHT" }) : null,
    el("span", { className: "tbord" }, el("b", { textContent: tekst }), sub ? el("small", { textContent: sub }) : null)), toets);
}

// Een houten bordje op het podium. Met { icoon } staat er een pixel-icoon op in plaats van tekst
// (de naam blijft als tooltip en voor schermlezers).
export function bordje(stage, tekst, [x, y], onclick, { icoon: ic, toets = null } = {}) {
  const b = el("button", { className: ic ? "bord bord-icoon" : "bord", onclick });
  if (ic) { b.append(icoon(ic, 2)); b.title = tekst; b.setAttribute("aria-label", tekst); } else b.textContent = tekst;
  b.style.left = `${x}px`; b.style.top = `${y}px`; stage.append(b); return metToets(b, toets);
}

// Een tekstballon boven iemand die praat (de verkoper …). punt [x, y]: waar het staartje naar wijst,
// in podiumpixels. De ballon blijft binnen het podium en schuift opzij voor een open zijpaneel, zodat
// je de tekst altijd helemaal leest. zeg(tekst, ms) toont hem een tijdje; stil() haalt hem weg.
export function tekstballon(stage, [x, y], { breed = 220 } = {}) {
  const b = el("div", { className: "ballon" });
  stage.append(b);
  let t = 0;
  bijVertrek(() => clearTimeout(t));
  function plaats() {
    const S = stage.getBoundingClientRect(), k = S.width / 640 || 1;
    // een paneel dat links over het podium ligt (computer): de ballon komt ernaast
    let min = 6;
    for (const p of document.querySelectorAll(".zijpaneel.links")) {
      const r = p.getBoundingClientRect();
      if (r.width && r.left <= S.left + 40 && r.top < S.bottom && r.bottom > S.top && r.right < S.right - 120) min = Math.max(min, (r.right - S.left) / k + 8);
    }
    b.style.maxWidth = `${Math.min(breed, 634 - min)}px`;
    const w = b.offsetWidth, h = b.offsetHeight;
    const links = Math.max(min, Math.min(634 - w, x - w / 2));
    b.style.left = `${links}px`; b.style.top = `${Math.max(4, y - h - 9)}px`;
    b.style.setProperty("--staart", `${Math.max(12, Math.min(w - 12, x - links))}px`);
  }
  return {
    el: b,
    zeg(tekst, ms = 2200 + tekst.length * 45) {
      b.textContent = tekst; b.classList.add("aan"); plaats();
      clearTimeout(t); t = setTimeout(() => b.classList.remove("aan"), ms);
    },
    stil(ms = 0) { clearTimeout(t); t = setTimeout(() => b.classList.remove("aan"), ms); },
  };
}

// Het eindscherm van een gevecht: een kaart midden op het podium met de titel, wat je kreeg (één
// regel per stukje, gescheiden door " · "), chips (bv. de xp) en de knoppen [tekst, actie, hoofd?, toets?].
// Staand (telefoon) staan de knoppen in het pult eronder; CSS verbergt ze dan hier.
// vermijd: elementen op het podium (bv. de schaduwen van de strijders) waar de kaart niet overheen
// mag; hij kiest dan het midden, links of rechts, waar hij het minst bedekt.
export function uitslagpaneel(stage, { titel = "", sub = "", chips = null, knoppen = [], goed = true, vermijd = [] } = {}) {
  stage.querySelector(":scope > .uitslag")?.remove();
  const p = el("div", { className: `uitslag${goed ? "" : " slecht"}` },
    titel ? el("b", { className: "utitel", textContent: titel }) : null,
    sub ? el("p", { className: "usub", innerHTML: sub.split(" · ").map((s) => `<span>${s}</span>`).join("") }) : null,
    chips,
    knoppen.length ? el("div", { className: "uknoppen" }, ...knoppen.map(([tekst, actie, hoofd, toets]) =>
      metToets(el("button", { className: hoofd ? "hoofd" : "", textContent: tekst, onclick: actie }), toets))) : null);
  for (const t of ["click", "pointerdown"]) p.addEventListener(t, (e) => e.stopPropagation());
  stage.append(p);
  if (vermijd.length && !document.documentElement.classList.contains("staand")) {
    const S = stage.getBoundingClientRect(), k = S.width / 640 || 1, w = p.offsetWidth;
    // waar ze staan, in podiumpixels, met wat ruimte voor armen en wapens (of wie er languit ligt)
    const plekken = vermijd.map((e) => e.getBoundingClientRect()).filter((r) => r.width).map((r) => (r.left + r.width / 2 - S.left) / k);
    const bedekt = (l) => plekken.reduce((n, x) => n + Math.max(0, Math.min(l + w, x + 48) - Math.max(l, x - 48)), 0);
    const [beste] = [(640 - w) / 2, 8, 632 - w].map((l) => [l, bedekt(l)]).sort((a, b) => a[1] - b[1]);
    p.style.left = `${beste[0]}px`; p.classList.add("opzij");
  }
  return { el: p, weg: () => p.remove() };
}
