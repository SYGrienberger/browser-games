// Iets op het podium dat je zelf verplaatst, met de muis of je vinger. Waar je het neerzet, blijft bewaard op dit apparaat
// (staand en liggend apart), en het kan nooit buiten beeld: de plek is een deel (0 tot 1) van de ruimte die over is.
//   sleepbaar(e, { naam, x, y })     x, y: waar het staat zolang je niets doet
// De css van e zet hem neer met --x en --y (zie hud/schadeteller.css). Een tik blijft een tik: knoppen erin werken gewoon.
import { isStaand } from "../kern/app.js";

const VANAF = 5, klem = (v) => Math.max(0, Math.min(1, v));      // zoveel pixels bewegen voor het slepen is
export function sleepbaar(e, { naam, x = 0.5, y = 0 }) {
  const sleutel = () => `batavieren-plek-${naam}-${isStaand() ? "staand" : "liggend"}`;
  let plek, p = null, gesleept = false;
  const zet = (nx, ny) => { plek = [klem(nx), klem(ny)]; e.style.setProperty("--x", plek[0]); e.style.setProperty("--y", plek[1]); };
  const lees = () => { let l = null; try { l = JSON.parse(localStorage.getItem(sleutel())); } catch { /* kapot: gewoon de vaste plek */ } zet(...(Array.isArray(l) && l.every(Number.isFinite) ? l : [x, y])); };
  lees();
  e.addEventListener("pointerdown", (ev) => { ev.stopPropagation(); gesleept = false; if (!ev.button) { p = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, plek }; luister(true); } });
  // op het hele venster: een snelle beweging is de rand al voorbij voor het slepen begint
  const luister = (aan) => { for (const [soort, f] of [["pointermove", schuif], ["pointerup", los], ["pointercancel", los]]) (aan ? addEventListener : removeEventListener)(soort, f, true); };
  function schuif(ev) {
    if (!p || ev.pointerId !== p.id) return;
    const dx = ev.clientX - p.x, dy = ev.clientY - p.y;
    if (!gesleept) { if (Math.hypot(dx, dy) < VANAF) return; gesleept = true; e.setPointerCapture(p.id); e.classList.add("sleept"); }
    const V = e.offsetParent.getBoundingClientRect(), E = e.getBoundingClientRect(), vrij = (a, b) => Math.max(1, a - b);
    zet(p.plek[0] + dx / vrij(V.width, E.width), p.plek[1] + dy / vrij(V.height, E.height));
  }
  function los(ev) { if (!p || ev.pointerId !== p.id) return; p = null; luister(false); e.classList.remove("sleept"); if (gesleept) localStorage.setItem(sleutel(), JSON.stringify(plek)); }
  // na het slepen telt de klik niet, en een tik hier kiest niets in het gevecht eronder
  e.addEventListener("click", (ev) => { if (gesleept) { gesleept = false; ev.preventDefault(); ev.stopPropagation(); } }, true);
  e.addEventListener("click", (ev) => ev.stopPropagation());
  return { lees };
}
