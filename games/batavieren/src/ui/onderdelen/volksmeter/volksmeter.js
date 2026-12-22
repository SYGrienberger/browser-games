import { el } from "../../../kern/dom.js";
import { icoon } from "../../pixel.js";

// De meter Germaan ↔ Romein: een balk met een wolfskop links en een adelaar rechts, en je bijnaam.
// stand: van −100 (Germaan) tot 100 (Romein).
export function volksmeter({ stand = 0, naam = "" }) {
  const s = Math.max(-100, Math.min(100, stand));
  return el("div", { className: "volksmeter", title: `Germaan of Romein: ${s ? `${Math.abs(s)} richting ${s < 0 ? "Germaan" : "Romein"}` : "precies in het midden"}` },
    naam ? el("b", {}, naam) : null,
    el("div", { className: "vmrij" }, icoon("wolf", 2), el("div", { className: "vmbalk" }, el("i", { style: `left:${50 + s / 2}%` })), icoon("adelaar", 2)));
}
