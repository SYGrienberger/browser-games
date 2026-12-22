import { el, tween } from "../../../kern/dom.js";

const los = (ouder, klas, tekst = "") => { const e = el("div", { className: klas, textContent: tekst }); ouder.append(e); return e; };
const zet = (e, x, y, zicht) => { e.style.left = `${x}px`; e.style.top = `${y}px`; e.style.opacity = zicht; };

// Vonken die van een punt wegspatten (een klap, stof, bloed). kracht: hoe ver.
export function vonken(ouder, x, y, kleuren, aantal = 10, kracht = 1) {
  for (let i = 0; i < aantal; i++) {
    const v = los(ouder, "vonk"); v.style.background = kleuren[i % kleuren.length];
    const a = Math.random() * Math.PI * 2, s = (20 + Math.random() * 30) * kracht;
    tween(380 + Math.random() * 200, (t) => zet(v, x + Math.cos(a) * s * t, y + Math.sin(a) * s * t + 30 * t * t, 1 - t)).then(() => v.remove());
  }
}
// Confetti die over het hele podium naar beneden dwarrelt.
export function confetti(stage, kleuren, aantal) {
  for (let i = 0; i < aantal; i++) {
    const v = los(stage, "vonk"); v.style.background = kleuren[i % kleuren.length];
    const x = 30 + Math.random() * 580, y = 40 + Math.random() * 40, dx = (Math.random() - 0.5) * 30;
    tween(1200 + Math.random() * 800, (t) => zet(v, x + dx * t + Math.sin(t * 9 + i) * 4, y + t * 190, t > 0.8 ? (1 - t) * 5 : 1)).then(() => v.remove());
  }
}
// Sterretjes die rond een punt draaien (verdoofd).
export function sterretjes(ouder, x, y) {
  for (let i = 0; i < 5; i++) {
    const v = los(ouder, "ster", "★");
    tween(900, (t) => { const a = t * Math.PI * 3 + (i / 5) * Math.PI * 2; zet(v, x + Math.cos(a) * 22 - 4, y + Math.sin(a) * 6, 1 - t * t); }).then(() => v.remove());
  }
}
