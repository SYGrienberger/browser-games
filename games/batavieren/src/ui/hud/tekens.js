// De tekens van de HUD: hartjes, bliksems, de amfora, wat er met een strijder is (woede, combo, open …).
import { ICON, px, AMFORA } from "../pixel.js";
import { el, opmaak, vulMet } from "../../kern/dom.js";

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

// Woede (een ster per misser, zie FOCUS in spel/strijd.js), COMBO (drie keer raak: je volgende aanval
// telt als zwaar) en OPEN (hij miste: raak hem nu).
export function staat(s, hout) {
  const f = s.focus ?? 0, o = hout ? ' class="o"' : "";
  return (f ? `<span class="focus" title="Woede: +${f * 8}% trefkans en meer kans op kritiek bij je volgende klap">${Array.from({ length: f }, () => px("ster", 0.8)).join("")}<b${o}>WOEDE</b></span>` : "")
    + ((s.reeks ?? 0) >= 3 ? `<span class="combo" title="Drie keer raak: je volgende aanval telt als een zware klap"><b${o}>COMBO</b></span>` : (s.reeks ?? 0) > 0 ? `<span class="reeks" title="Treffers op rij (bij 3: combo)"><b${o}>${s.reeks}×</b></span>` : "")
    + (s.open ? `<span class="open" title="Open na een misser: makkelijker en harder te raken"><b${o}>OPEN</b></span>` : "")
    + (s.zwak != null ? `<span class="open" title="In de armen geraakt: zijn volgende aanval doet minder schade"><b${o}>ZWAK</b></span>` : "")
    + (s.mank != null ? `<span class="open" title="In de benen geraakt: kan niet rennen en is makkelijker te raken"><b${o}>MANK</b></span>` : "")
    + (s.lading ? `<span class="combo" title="Je volgende rake klap doet ${Math.round(s.lading * 100)}% meer schade"><b${o}>KRACHT</b></span>` : "")
    + (s.stil ? `<span class="open" title="Nog ${s.stil} ${s.stil === 1 ? "beurt" : "beurten"} geen vaardigheden"><b${o}>STIL ${s.stil}</b></span>` : "")
    + (s.gif ? `<span class="open" title="Nog ${s.gif.n} ${s.gif.n === 1 ? "beurt" : "beurten"} ${s.gif.schade} leven kwijt aan het begin van je beurt"><b${o}>${{ brand: "BRAND", bloed: "WOND", vorst: "KOU", vloek: "VLOEK" }[s.gif.soort] ?? "GIF"} ${s.gif.n}</b></span>` : "");
}

// ---------------------------------------------------------------- HUD + knoppen
export const vlak = (klas, html = "") => el("div", { className: klas }, opmaak(html));
// Het getal (44/60) met een korte flits als het verandert: rood omlaag, groen omhoog.
export function zetGetal(e, nu, max, voor) {
  vulMet(e, nu, el("small", {}, `/${max}`));
  e.classList.toggle("laag", nu <= max * 0.25);
  if (voor == null || voor === nu) return;
  e.classList.remove("min", "plus"); void e.offsetWidth; e.classList.add(nu < voor ? "min" : "plus");
}
