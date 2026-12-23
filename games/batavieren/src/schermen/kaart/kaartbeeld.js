// Een grote kaart op het podium: je ziet er een stuk van en schuift hem met je vinger of muis. Gedeeld door de
// wereldkaart (schermen/reis.js) en de kaart van een gebied (schermen/gebied.js).
//
//   const K = kaartbeeld({ bg, breed, hoog, x, y })   x, y: waar jij staat
//   K.pad(punten, "pad dicht")                        een stippelpad
//   K.speld({ x, y, naam, kop, stand, links, kies })  een speld met zijn naam; stand: open, klaar, nu, thuis, dicht, raid
//                                                    icoon: een pixelicoon in plaats van kop (een grotere speld); af: met een vinkje
//   K.kijk(x, y)                                      schuif de kaart daarheen
//   await K.loop(punten, { tot, actief })             jouw portretje loopt (tot 0.5: halverwege stil)
//   K.roep("HINDERLAAG!")                             grote letters over de kaart
import { el, tween, ease, wait, app, vulMet } from "../../kern/dom.js";
import { podium, portret, lookSpeler, BREED, HOOG } from "../../kern/podium.js";
import { isApp, isStaand } from "../../kern/app.js";
import { lengte } from "../../data/paden.js";
import { drukknop, omroep } from "../../ui/onderdelen.js";
import { icoon } from "../../ui/pixel.js";

const NS = "http://www.w3.org/2000/svg";
const MS_PER_PIXEL = 7;
// Op een computer staat het paneel naast de kaart: die is dan zo breed (reis.css: .kaartraam), en tijdens het lopen
// weer het hele beeld. Op een liggende telefoon ligt het paneel eroverheen: wat je bekijkt, komt in het midden van de rest.
const NAAST = 404, MIDDEN_TELEFOON = 165;

export function kaartbeeld({ bg, breed, hoog, x, y }) {
  const P = podium(bg), { stage, wrap } = P;
  const img = stage.querySelector("img.bg"), vlak = el("div", { className: "kaartvlak" }), raam = el("div", { className: "kaartraam" }, vlak);
  Object.assign(img.style, { inset: "auto", left: "0", top: "0", width: `${breed}px`, height: `${hoog}px` });
  Object.assign(vlak.style, { width: `${breed}px`, height: `${hoog}px` });
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "paden"); svg.setAttribute("viewBox", `0 0 ${breed} ${hoog}`);
  vlak.append(img, svg); stage.prepend(raam);
  P.scherm.classList.add("kaartscherm");
  const O = omroep(stage);

  // jij: een rond portretje
  const ik = el("div", { className: "ik" }), gezicht = el("canvas");
  ik.append(gezicht); portret(gezicht, lookSpeler(), 20); vlak.append(ik);
  const zet = (px, py) => { ik.style.left = `${px}px`; ik.style.top = `${py}px`; };

  // de camera: linksboven in kaartpixels
  let cx = 0, cy = 0, vrij = false, keer = 0;
  const klem = (v, max) => Math.max(0, Math.min(max, v));
  const zicht = () => (isApp || vrij ? BREED : NAAST);
  const camera = (nx, ny) => { cx = klem(nx, breed - zicht()); cy = klem(ny, hoog - HOOG); vlak.style.transform = `translate(${-cx}px, ${-cy}px)`; };
  const naar = (px, py) => [px - (isApp && !vrij && !isStaand() ? MIDDEN_TELEFOON : zicht() / 2), py - HOOG / 2];
  async function kijk(px, py, ms = 450) {
    const mijn = ++keer, [nx, ny] = naar(px, py).map((v, i) => klem(v, i ? hoog - HOOG : breed - zicht())), x0 = cx, y0 = cy;
    await tween(ms, (t) => { if (mijn === keer) camera(x0 + (nx - x0) * ease(t), y0 + (ny - y0) * ease(t)); });
  }
  camera(...naar(x, y)); zet(x, y);

  // slepen (een tik op een speld blijft een tik)
  let sleep = null;
  raam.addEventListener("pointerdown", (e) => { sleep = { x: e.clientX, y: e.clientY, cx, cy, ver: false }; });
  raam.addEventListener("pointermove", (e) => {
    if (!sleep || !e.buttons) return;
    const k = raam.getBoundingClientRect().width / zicht(), dx = (e.clientX - sleep.x) / k, dy = (e.clientY - sleep.y) / k;
    if (Math.hypot(dx, dy) > 5) sleep.ver = true;
    if (sleep.ver) { keer++; camera(sleep.cx - dx, sleep.cy - dy); }
  });
  raam.addEventListener("click", (e) => { if (sleep?.ver) { e.stopPropagation(); e.preventDefault(); } sleep = null; }, true);

  function pad(punten, klas = "pad") {
    const l = document.createElementNS(NS, "polyline");
    l.setAttribute("points", punten.map((q) => q.join(",")).join(" ")); l.setAttribute("class", klas);
    svg.append(l); return l;
  }
  function speld({ x: px, y: py, naam, kop, icoon: beeld = null, af = false, stand, links = false, kies }) {
    const b = drukknop({ klas: `speld ${stand}${beeld ? " metbeeld" : ""}`, titel: naam, naam, stil: true, onclick: kies, stijl: { left: `${px}px`, top: `${py}px` } }, beeld ? icoon(beeld, 2, { cls: "beeld" }) : el("span", { className: "kop", textContent: kop }), af && beeld ? el("span", { className: "af", textContent: "✓" }) : null);
    const n = el("div", { className: `plaats${links ? " l" : ""}${beeld ? " metbeeld" : ""}`, textContent: naam });
    n.style.left = `${px}px`; n.style.top = `${py}px`;
    vlak.append(n, b); return b;
  }
  // Lopen, met de camera erachteraan. Tik op de kaart om harder te lopen.
  async function loop(punten, { tot = 1, actief = () => true } = {}) {
    vrij = true; keer++; P.scherm.classList.add("onderweg"); camera(cx, cy);
    const mijn = keer, eind = lengte(punten) * tot; let ver = 0, vlug = 1;
    const sneller = () => { vlug = 4; }; raam.addEventListener("pointerdown", sneller);
    for (let i = 1; i < punten.length && ver < eind; i++) {
      const [x0, y0] = punten[i - 1], [x1, y1] = punten[i], stuk = Math.hypot(x1 - x0, y1 - y0), deel = Math.min(1, (eind - ver) / Math.max(1, stuk));
      ik.classList.toggle("links", x1 < x0);
      let t = 0, voor = performance.now();
      while (t < deel && actief()) {
        await tween(0, () => {}); const nu = performance.now(); t = Math.min(deel, t + ((nu - voor) * vlug) / (stuk * MS_PER_PIXEL || 1)); voor = nu;
        const px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t; zet(px, py);
        if (mijn === keer) { const [nx, ny] = naar(px, py); camera(cx + (nx - cx) * 0.12, cy + (ny - cy) * 0.12); }
      }
      if (!actief()) return;
      ver += stuk * deel;
    }
    raam.removeEventListener("pointerdown", sneller);      // (hij blijft breed: hierna komt een ander scherm of een ontmoeting)
  }
  async function roep(tekst, klein = "", ms = 1300) { ik.classList.add("schrik"); O.groot(`${tekst}${klein ? `<small>${klein}</small>` : ""}`, "18px"); await wait(ms); O.groot(""); }
  vulMet(app(), wrap);
  return { ...P, vlak, pad, speld, kijk, loop, roep };
}
