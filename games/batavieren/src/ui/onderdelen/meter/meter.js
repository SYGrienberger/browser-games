import { el, klassen } from "../../../kern/dom.js";

// Een balk die je steeds bijwerkt (leven, uithouding). klas: de kleur en de hoogte.
// getal: een element voor het getal over de balk heen. Geeft { el, zet(deel) }: deel van 0 tot 1.
export function meter({ klas = "", getal = null } = {}) {
  const vul = el("i");
  return { el: el("div", { className: klassen("meter", klas) }, vul, getal), zet: (deel) => { vul.style.width = `${Math.max(0, Math.min(1, deel)) * 100}%`; } };
}
// Een balk die van het midden naar links (rood) of rechts loopt: het publiek. zet(v): van −100 tot 100.
export function weegmeter({ klas = "" } = {}) {
  const vul = el("i");
  return { el: el("div", { className: klas }, vul), zet(v) {
    const p = Math.max(-100, Math.min(100, v));
    Object.assign(vul.style, p >= 0 ? { left: "50%", right: `${50 - p / 2}%`, background: "" } : { right: "50%", left: `${50 + p / 2}%`, background: "#d8454a" });
  } };
}
