// De tekens van de HUD: hartjes, bliksems, de amfora, wat er met een strijder is (woede, combo, open …).
import { ICON, px, AMFORA } from "../pixel.js";
import { el, opmaak, vulMet } from "../../kern/dom.js";
import { volVan, heeftMoves, isBezield } from "../../spel/strijd.js";

const LEEG = { R: "#4a2e28", r: "#2f1e1a", W: "#6a4a40" };
const HALF = ICON.hart.map((r) => [...r].map((c, x) => (x >= 5 && "RrW".includes(c) ? { R: "E", r: "e", W: "E" }[c] : c)).join(""));
function hart(v, k) { return v >= 0.75 ? px("hart", k) : v >= 0.25 ? px("hart", k, { rows: HALF }) : px("hart", k, { map: LEEG }); }
// Een icoon per 10 punten, maar nooit meer dan 10 (sterke strijders): dan is elk icoon meer waard.
const MAXIKOON = 10;
const verdeel = (max) => { const n = Math.min(MAXIKOON, Math.ceil(max / 10)); return [n, max / n]; };
export const harten = (hp, max, k) => { const [n, per] = verdeel(max); return Array.from({ length: n }, (_, i) => hart((hp - i * per) / per, k)).join(""); };
export const bliksems = (sta, max, k) => { const [n, per] = verdeel(max); return Array.from({ length: n }, (_, i) => px("bliksem", k, sta - i * per >= per / 2 ? {} : { map: { Y: "#5a4a2a" }, cls: "dof" })).join(""); };
export function amfora(level, k) {
  const top = 3, bodem = AMFORA.length - 2, grens = Math.round(bodem - (bodem - top) * Math.max(0, Math.min(1, level)));
  const rows = AMFORA.map((r, y) => r.replace(/L/g, y >= grens ? (y === grens ? "H" : "L") : "D"));
  return px("", k, { rows, map: { L: "#c8323a", H: "#ff8a7a", D: "#3a2420", w: "#c9b48e" } });
}
export const kosten = (n, k = 0.8) => Array.from({ length: n }, () => px("bliksem", k)).join("");

// Wat er met een strijder is, als lijst: [{ klas, tekst, uitleg, sterren?, alleenVeld? }]. De HUD en het pult tonen de
// tekst als label; het venster "Het veld" (hud/veld.js) zet de uitleg erbij. alleenVeld: alleen daar en op het pult.
const beurten = (n) => `${n} ${n === 1 ? "beurt" : "beurten"}`;
const GIF = { brand: ["BRAND", "staat in brand"], bloed: ["WOND", "heeft een diepe wond"], vorst: ["KOU", "heeft het ijskoud"], vloek: ["VLOEK", "is vervloekt"] };
export function toestanden(s) {
  const f = s.focus ?? 0, r = s.reeks ?? 0, [gif, hoe] = GIF[s.gif?.soort] ?? ["GIF", "is vergiftigd"];
  return [
    !heeftMoves(s) ? null : isBezield(s) ? { klas: "bezield", tekst: "BEZIELD", uitleg: "De balk is vol: er kan een move of spreuk komen" }
      : s.bezieling > 0 && { klas: "reeks", tekst: `✦${s.bezieling}/${volVan(s)}`, uitleg: `Bezieling ${s.bezieling} van ${volVan(s)}. Raak slaan vult hem; vol, dan kan er een move of spreuk` },
    f && { klas: "focus", tekst: "WOEDE", sterren: f, uitleg: `Woede: +${f * 8}% trefkans en meer kans op kritiek bij de volgende klap` },
    r >= 3 ? { klas: "combo", tekst: "COMBO", uitleg: "Drie keer raak: de volgende aanval telt als een zware klap" } : r > 0 && { klas: "reeks", tekst: `${r}×`, uitleg: `${r} keer raak op rij (bij 3: combo)` },
    s.open && { klas: "open", tekst: "OPEN", uitleg: "Open na een misser: makkelijker en harder te raken" },
    s.zwak != null && { klas: "open", tekst: "ZWAK", uitleg: "In de armen geraakt: de volgende aanval doet minder schade" },
    s.mank != null && { klas: "open", tekst: "MANK", uitleg: "In de benen geraakt: kan niet rennen en is makkelijker te raken" },
    s.verdoofd && { klas: "open", tekst: "SUF", uitleg: "Verdoofd of vast: slaat de volgende beurt over", alleenVeld: true },
    s.verdedigt && { klas: "combo", tekst: "SCHILD", uitleg: "Verdedigt: een klap doet veel minder", alleenVeld: true },
    s.lading && { klas: "combo", tekst: "KRACHT", uitleg: `De volgende rake klap doet ${Math.round(s.lading * 100)}% meer schade` },
    s.brouw?.kracht && { klas: "combo", tekst: "BEER", uitleg: `Berenbloed: ${Math.round(s.brouw.kracht * 100)}% meer schade`, alleenVeld: true },
    s.brouw?.verdediging && { klas: "combo", tekst: "BAST", uitleg: `Eikenbast: ${Math.round(s.brouw.verdediging * 100)}% minder schade van klappen`, alleenVeld: true },
    s.brouw?.energie && { klas: "combo", tekst: "VOS", uitleg: `Vossenadem: elke beurt ${s.brouw.energie} uithouding erbij`, alleenVeld: true },
    s.brouw?.regen && { klas: "combo", tekst: `BRON ${s.brouw.regen.n}`, uitleg: `Bronwater: nog ${beurten(s.brouw.regen.n)} ${s.brouw.regen.hp} leven erbij` },
    s.stil && { klas: "open", tekst: `STIL ${s.stil}`, uitleg: `Nog ${beurten(s.stil)} geen vaardigheden` },
    s.gif && { klas: "open", tekst: `${gif} ${s.gif.n}`, uitleg: `Hij ${hoe}: nog ${beurten(s.gif.n)} ${s.gif.schade} leven kwijt aan het begin van zijn beurt` },
  ].filter(Boolean);
}
export function staat(s, hout) {
  const o = hout ? ' class="o"' : "";
  return toestanden(s).filter((t) => !t.alleenVeld).map((t) => `<span class="${t.klas}" title="${t.uitleg}">${Array.from({ length: t.sterren ?? 0 }, () => px("ster", 0.8)).join("")}<b${o}>${t.tekst}</b></span>`).join("");
}

// Hoe vol de balk voor een move is, onderlangs op zijn knop (o uit opties()).
export const laadbalk = (o) => { const e = el("i", { className: "laadbalk" }); e.style.width = `${o.balk * 100}%`; return e; };

// ---------------------------------------------------------------- HUD + knoppen
export const vlak = (klas, html = "") => el("div", { className: klas }, opmaak(html));
// Het getal (44/60) met een korte flits als het verandert: rood omlaag, groen omhoog.
export function zetGetal(e, nu, max, voor) {
  vulMet(e, nu, el("small", {}, `/${max}`));
  e.classList.toggle("laag", nu <= max * 0.25);
  if (voor == null || voor === nu) return;
  e.classList.remove("min", "plus"); void e.offsetWidth; e.classList.add(nu < voor ? "min" : "plus");
}
