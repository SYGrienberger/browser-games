// Kleine bouwstenen voor schermen, zodat elk scherm er hetzelfde uitziet en een nieuw scherm
// weinig werk is. Alles wat over het podium heen ligt (zijpaneel, venster) hangt in het "scherm"
// van podium() en schaalt mee met de breedte, maar met gewone pixels voor leesbare tekst.
import { el } from "../kern/dom.js";

// Een rij met een balkje: label, waarde 0..1 voor de balk, tekst erachter, uitleg bij hover.
export const balk = (label, v, tekst, uitleg) => el("div", { className: "srij", title: uitleg ?? "" },
  el("span", { textContent: label }), el("i", {}, el("b", { style: `width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%` })), el("em", { textContent: tekst }));

// Tabbladen: lijst [[id, tekst], …]; kies(id) bij klikken.
export const tabs = (lijst, actief, kies) => el("div", { className: "tabs" }, ...lijst.map(([id, t]) => el("button", { textContent: t, className: id === actief ? "on" : "", onclick: () => kies(id) })));

export const knop = (tekst, onclick, { hoofd = false, klas = "", titel = "" } = {}) => el("button", { textContent: tekst, onclick, className: `${hoofd ? "hoofd " : ""}${klas}`, title: titel });

// Een paneel aan de zijkant van het beeld, met een kop en een scrollbare inhoud.
// kant: "links" of "rechts". sluit: als je het mag wegklikken (✕). Geeft { el, kop, vul, weg }.
export function zijpaneel(scherm, { kant = "links", titel = "", sluit = null, breed = false } = {}) {
  const kop = el("div", { className: "zpkop" }), inhoud = el("div", { className: "zpinhoud" });
  const p = el("div", { className: `zijpaneel ${kant}${breed ? " breed" : ""}` }, kop, inhoud);
  for (const t of ["click", "pointerdown"]) p.addEventListener(t, (e) => e.stopPropagation());
  const zetKop = (t, ...extra) => kop.replaceChildren(...[el("b", { textContent: t }), ...extra, sluit ? el("button", { className: "zpsluit", textContent: "✕", title: "Sluiten", onclick: sluit }) : null].filter(Boolean));
  zetKop(titel);
  scherm.append(p);
  return { el: p, kop: zetKop, vul: (...k) => { const y = inhoud.scrollTop; inhoud.replaceChildren(...k.filter(Boolean)); inhoud.scrollTop = y; }, inhoud, weg: () => p.remove() };
}

// Een venster over het hele beeld (bv. je strijder). Esc of ✕ sluit het.
export function venster(scherm, titel, ...kids) {
  const sluit = () => { laag.remove(); removeEventListener("keydown", esc, true); };
  const esc = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); sluit(); } };
  const laag = el("div", { className: "venster" }, el("div", { className: "zpkop" }, el("b", { textContent: titel }), el("button", { className: "zpsluit", textContent: "✕", onclick: sluit })), ...kids);
  for (const t of ["click", "pointerdown"]) laag.addEventListener(t, (e) => e.stopPropagation());
  addEventListener("keydown", esc, true);
  scherm.append(laag);
  return { el: laag, sluit };
}

// Zwevende tekst op het podium (-12, KRITIEK!, +1 KRACHT …).
export function zweef(stage, x, y, tekst, kleur = "geel", ms = 1000) {
  const e = el("div", { className: `fx ${kleur}`, textContent: tekst }); e.style.left = `${x}px`; e.style.top = `${y}px`;
  stage.append(e); setTimeout(() => e.remove(), ms);
}

// Een houten bordje op het podium.
export function bordje(stage, tekst, [x, y], onclick) {
  const b = el("button", { className: "bord", textContent: tekst, onclick }); b.style.left = `${x}px`; b.style.top = `${y}px`; stage.append(b); return b;
}
