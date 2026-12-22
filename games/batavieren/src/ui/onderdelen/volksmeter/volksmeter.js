import { el } from "../../../kern/dom.js";
import { icoon } from "../../pixel.js";

const plek = (v) => `${50 + Math.max(-100, Math.min(100, v)) / 2}%`;
const kant = (v) => (v < 0 ? "germaan" : "romein");

// De meter Germaan ↔ Romein: een balk met een wolfskop links en een adelaar rechts, en je bijnaam.
// stand: van −100 (Germaan) tot 100 (Romein). van: waar hij stond, dan schuift hij in beeld naar stand.
// kansen: [schuif, …] van een keuze die je nog moet maken: streepjes waar elke optie je brengt.
export function volksmeter({ stand = 0, naam = "", van = null, kansen = [] }) {
  const wijzer = el("i", { style: `left:${plek(van ?? stand)}` });
  if (van != null) setTimeout(() => { wijzer.style.left = plek(stand); }, 700);
  return el("div", { className: "volksmeter", title: `Germaan of Romein: ${stand ? `${Math.abs(stand)} richting ${stand < 0 ? "Germaan" : "Romein"}` : "precies in het midden"}` },
    naam ? el("b", {}, naam) : null,
    el("div", { className: "vmrij" }, icoon("wolf", 2), el("div", { className: "vmbalk" }, kansen.map((k) => el("u", { className: kant(k), style: `left:${plek(stand + k)}` })), wijzer), icoon("adelaar", 2)),
    el("div", { className: "vmnamen" }, el("span", {}, "Germaan"), el("span", {}, "Romein")));
}
// Welke kant een keuze op gaat, voor op een knop: wolf "Germaan +10" of adelaar "Romein +10".
export const volkskant = (schuif) => el("span", { className: `volkskant ${kant(schuif)}` }, icoon(schuif < 0 ? "wolf" : "adelaar", 1), `${schuif < 0 ? "Germaan" : "Romein"} +${Math.abs(schuif)}`);
