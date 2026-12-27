// Het gevecht in 3D. De motor en de animaties rekenen op één lijn, in podiumpixels: x langs de baan, y omlaag (GROND is de
// vloer). Hier krijgt dat zijn plek in de ruimte (kern/ruimte/): de camera, het decor rondom, wie er naar voren of naar
// achteren staat, en waar een effect, een bord of een tik in beeld hoort.
//
// Opstelling: vechten er meer mensen, dan staan ze niet achter elkaar op die lijn maar in een halve kring om hun
// tegenstander (f.z, meters naar voren). Wie toeslaat, stapt naar het vlak van zijn doelwit. Alleen beeld.
import { GROND, poseer, figuur } from "../../kern/podium.js";
import { el } from "../../kern/dom.js";
import { PX_PER_M } from "../../spel/pixel.js";
import { maakLens, GRAAD, SCHUIN } from "../../kern/ruimte/lens.js";
import { maakDecor, straalVan } from "../../kern/ruimte/decor.js";
import { KIM, plaatNaam } from "../../data/rondom.js";
import { maakFiguren } from "../../kern/ruimte/figuren.js";
import { kleuringBij, metNood, GEWOON } from "../../data/kleuring.js";
import { natBij } from "../../data/lucht.js";
import { zetKleuring } from "../../spel/kleuring.js";
import { instelling } from "../../kern/instellingen.js";
import { lichtRondom } from "../../kern/ruimte/zon.js";

const KRING = [0, 0.95, -0.95, 1.75, -1.75, 0.45, -0.45];   // de plekken in een ploeg, van het midden naar buiten
const klem = (v, a, b) => Math.max(a, Math.min(b, v)), kleurVan = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export function maakRuimte(B) {
  const L = maakLens(), midden = B.BREED / 2, D = maakDecor(straalVan(B)), T = maakFiguren();
  const ids = Object.keys(B.F), ploegen = ["a", "b"].map((t) => ids.filter((id) => B.g.s[id].team === t));
  // het plaatje van het podium blijft de baas over welke plek het is (data/gebied/gemeen.js wisselt het)
  let zon = null; const plaat = () => { zon = lichtRondom(B.bg.src); D.zet(B.bg.src); }; B.bg.addEventListener("load", plaat); plaat(); B.bg.hidden = true;
  B.wereld.prepend(D.canvas, T.canvas); B.stage.classList.add("ruimte");
  for (const team of ploegen) team.forEach((id, i) => { const f = B.F[id]; f.vast_z = f.z = team.length > 1 ? KRING[i % KRING.length] : 0; });
  const naast = Object.values(B.g.s).some((x) => x.team === "a" && ploegen[0].length > 1) && ploegen[1].length > 1;
  // staan er aan twee kanten evenveel, dan ieder tegenover zijn eigen man
  if (naast) ploegen[1].forEach((id, i) => { B.F[id].vast_z = B.F[id].z = KRING[i % KRING.length]; });

  let paar = null, fijn = 1;                              // paar: [wie, doel] van wat er nu gebeurt
  const meter = (x, y = GROND) => ({ x: (x - midden) / PX_PER_M, y: (GROND - y) / PX_PER_M });
  const punt = (x, y, z = 0) => L.punt((x - midden) / PX_PER_M, (GROND - y) / PX_PER_M, z);
  // hoe ver naar voren iets op x hoort: tussen wie slaat en wie geraakt wordt, anders bij wie er het dichtst bij staat
  function diepte(x) {
    if (paar) { const [a, d] = paar, t = Math.abs(d.x - a.x) < 1 ? 1 : klem((x - a.x) / (d.x - a.x), 0, 1); return a.z + (d.z - a.z) * t; }
    let beste = null; for (const f of B.figs) { const w = Math.abs(f.x - x); if (w < 90 && (!beste || w < beste.w)) beste = { w, z: f.z ?? 0 }; }
    return beste?.z ?? 0;
  }
  const kant = () => (Math.cos(L.hoek * GRAAD) < 0 ? -1 : 1);
  // Een effect ligt in het vlak van het gevecht. Kijk je langs de baan, dan zou dat vlak een streep worden: daarom draait
  // alles vlak bij een strijder met de camera mee (rest), en gaat alleen de weg ertussen echt de diepte in (hart).
  function effect(x, y, dz = 0) {
    let hart, rest;
    const dicht = paar ?? (() => { let b = null; for (const f of B.figs) { const w = Math.abs(f.x - x); if (w < 110 && (!b || w < b.w)) b = { w, f }; } return b ? [b.f, b.f] : null; })();
    if (!dicht) return punt(x, y, dz);
    const [a, d] = dicht, lang = Math.abs(d.x - a.x), dir = d.x < a.x ? -1 : 1, r = Math.min(64, lang * 0.45), t = (x - a.x) * dir;
    if (lang < 4 || t < r) { rest = klem(t, -110, Math.max(r, lang < 4 ? 110 : r)); hart = a.x + (t - rest) * dir; }
    else if (t > lang - r) { rest = klem(t - lang, -r, 110); hart = a.x + (t - rest) * dir; }
    else { const u = (t - r) / (lang - 2 * r); hart = a.x + dir * lang * u; rest = r - 2 * r * u; }
    const p = punt(hart, y, diepte(hart) + dz);
    p.x += rest * dir * p.s * kant() * Math.max(0.6, Math.abs(Math.cos(L.hoek * GRAAD)));
    return p;
  }

  // Een punt in de wereld waar je gewone elementen aan hangt (tekst, vonken): het blijft op zijn plek als je draait en
  // ruimt zichzelf op als het leeg is. tekst: leesbaar groot, en nooit buiten beeld.
  const ankers = new Set();
  function anker(x, y, { tekst = false } = {}) {
    const e = el("div", { className: "anker" }), A = { e, x, y, tekst, z: diepte(x), w: 0 }; ankers.add(A); B.wereld.append(e); zetAnker(A);
    return e;
  }
  function zetAnker(A) {
    const p = effect(A.x, A.y); let s = p.s;
    if (A.tekst) { s = klem(s, 0.85, 1.15); A.w ||= A.e.firstChild?.offsetWidth ?? 0; const w = (A.w / 2) * s + 4; p.x = klem(p.x, w, L.breed - w); }
    A.e.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${s.toFixed(3)})`;
  }
  // boven iemands hoofd of bij zijn voeten: hoog in podiumpixels
  const boven = (f, hoog = 0) => punt(f.x, (f.grond ?? GROND) - hoog, f.z ?? 0);

  // hoe iemand in beeld staat: hij kijkt net niet van opzij maar iets naar jou toe, aan welke kant je ook staat
  function draai(f) {
    const s = Math.sin(f.yaw * GRAAD), zij = klem((Math.abs(s) - 0.7) / 0.15, 0, 1);
    return f.yaw + (f.draai ?? 0) * zij + Math.sign(s) * 28 * (1 - Math.cos(L.hoek * GRAAD)) * zij;
  }
  // een plek op de voorste plaat (in podiumpixels, zoals de bordjes van een kamp)
  function opPlaat(px, py) {
    const s = straalVan(B), a = (px / 640 - 0.5) * 90 * GRAAD;
    return L.punt(Math.sin(a) * s, ((KIM[plaatNaam(B.bg.src)] ?? 0.63) - py / 360) * s * (Math.PI / 2) * 0.5625, -Math.cos(a) * s);
  }
  let sluier = null, nood = 0;
  // de kleurfilter van deze plaat; ben jij er slecht aan toe, dan trekt de kleur langzaam weg
  function filter(mooi) {
    const deel = B.ik.hp / (B.ik.maxHp ?? B.ik.hp), wil = B.g.klaar ? 0 : klem((0.35 - deel) / 0.25, 0, 1); nood += ((wil || 0) - nood) * 0.04;
    zetKleuring(mooi ? metNood(kleuringBij(plaatNaam(B.bg.src)) ?? GEWOON, nood) : GEWOON);
  }
  function frame(nu, { doel, protagonisten }) {
    L.breed = B.zicht(); L.stel();
    if (sluier) { D.licht.sluier = sluier; sluier = null; } else D.licht.sluier = [0, 0, 0, 0];
    const lijst = [];
    for (const f of B.figs) {
      if (f.canvas.style.display === "none") continue;
      f.z ??= 0; f.z += ((f.naar_z ?? f.vast_z ?? 0) - f.z) * 0.14;
      // hij kijkt naar wie hij voor zich heeft, ook als die verder naar voren of naar achteren staat
      const t = f.tegen, wil = t && f.val < 0.1 ? klem((Math.atan2(t.x - f.x, ((t.z ?? 0) - f.z) * PX_PER_M) * 180) / Math.PI - 90 * Math.sign(t.x - f.x || 1), -55, 55) : 0;
      f.draai = (f.draai ?? 0) + (wil - (f.draai ?? 0)) * 0.12;
      // een grote aanval van een raidbaas tekent hem zelf (animaties/baas.js): dan alleen zijn schaduw en zijn plek
      if (f.elders) { const w = f.elders(), q = w && L.punt(w.x, 0, w.z); if (q && w.y > -1) lijst.push({ f, x: w.x, y: 0, z: w.z, yaw: f.yaw, diep: q.diep, zicht: 1, licht: 1, q, leeg: true }); continue; }
      poseer(f, nu);
      const p = meter(f.x, f.grond), q = L.punt(p.x, 0, f.z);
      f.toon = draai(f); lijst.push({ f, x: p.x, y: p.y, z: f.z, yaw: f.toon, diep: q.diep, zicht: f.zicht ?? 1, licht: licht(), q });
    }
    doorkijk(lijst, protagonisten);
    fijn = L.ver > 16 ? 1.5 : 1;
    const mooi = instelling("mooi"), nat = mooi ? natBij(plaatNaam(B.bg.src)) : 0; D.licht.bloom = mooi ? 1 : 0; D.licht.nat = nat; filter(mooi);
    D.teken(L);
    T.teken(L, lijst, { licht: licht(), fijn, zon, mooi, nat, straal: straalVan(B), doelwit: doel ? { x: meter(doel.x).x, z: doel.z, r: 0.55 * (doel.rig.schaduw ?? 70) / 70, zicht: 0.45 + 0.4 * Math.sin(nu / 180) ** 2 } : null });
    zetKleuring();                                       // andere tekenaars (portretten, plaatjes) blijven gewoon
    for (const A of [...ankers]) { if (A.oud && !A.e.childElementCount) { A.e.remove(); ankers.delete(A); } else { A.oud = true; zetAnker(A); } }
    for (const { f, q } of lijst) Object.assign(f.schaduw.style, { left: `${q.x - 35 * q.s}px`, top: `${q.y - 6}px`, width: `${70 * q.s}px` });
  }
  const licht = () => D.licht.sterk * (1 - D.licht.sluier[3] * 0.45);
  // wie tussen de camera en de hoofdrolspelers staat, wordt doorzichtig
  function doorkijk(lijst, hoofd) {
    for (const p of lijst) {
      const f = p.f, dicht = !hoofd.includes(f) && lijst.some((o) => hoofd.includes(o.f) && o.diep > p.diep + 0.35 && Math.abs(o.q.x - p.q.x) < 52 * p.q.s * Math.max(1, (f.rig.schaduw ?? 70) / 90));
      f.door = (f.door ?? 1) + ((dicht ? 0.3 : 1) - (f.door ?? 1)) * 0.12; p.zicht *= f.door;
    }
  }
  B.ruimte = {
    L, D, los: T.los, grond: T.grond, vlek: T.vlek, meter, punt, opPlaat, effect, diepte, anker, boven, kant, frame,
    plat: () => klem(Math.sin(L.hoog * GRAAD) / Math.sin(SCHUIN * GRAAD), 0.4, 3.2),
    sluier: (kleur, zicht) => { if (!sluier || zicht > sluier[3]) sluier = [...kleurVan(kleur), klem(zicht, 0, 1)]; },
    // wat er nu gebeurt: wie en met wie. dichtbij: hij stapt naar het vlak van zijn doelwit
    paar(wie, doel, dichtbij) {
      const f = B.F[wie], d = B.F[doel] ?? null; for (const x of Object.values(B.F)) delete x.naar_z;
      paar = f && d && f !== d ? [f, d] : null; if (paar && dichtbij) f.naar_z = d.z;
      return paar;
    },
    nu: () => paar,
    fijn: () => fijn,
  };
  // een figuur erbij (een makker, iemand uit het verhaal)
  B.figuur = (look, x, yaw) => { const f = figuur(null, look, x, yaw); f.z = 0; B.wereld.append(f.schaduw); B.figs.push(f); return f; };
}
