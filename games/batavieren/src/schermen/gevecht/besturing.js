// Wat jij kiest: je doelwit, waar je op mikt en je zet, met knoppen, tikken in het beeld of toetsen (TOETSEN).
import { bijVertrek } from "../../kern/schermen.js";
import { AANVALLEN, ZONES } from "../../spel/regels.js";
import { VAARDIGHEDEN } from "../../spel/vaardigheden.js";
import { opties, vijanden, doelVan, afstand, samenspel } from "../../spel/strijd.js";
import { vaardigheden } from "../../ui/hud.js";
import { bovensteLaag } from "../../ui/onderdelen.js";
import { buidelOptie, openBuidel } from "./buidel.js";
import { loopZet } from "../../ui/hud/keuzes.js";
import * as S from "../../kern/geluid.js";

const TOETSEN = { q: "renterug", e: "renvooruit", f: "schop", a: "terug", arrowleft: "terug", d: "vooruit", arrowright: "vooruit", 1: "snel", 2: "normaal", 3: "zwaar", s: "verdedig", w: "uitdagen", r: "rust", p: "drink", i: "buidel", g: "dek", b: "hulp", h: "help", t: "schiet" };

export function maakBesturing(B) {
  // je doelwit: wie je aanvalt of schopt (standaard de dichtstbijzijnde vijand)
  // (gekozen: je koos hem zelf, dan blijft hij het tot hij neergaat; vriend: wie je wilt dekken of helpen)
  // wachten: de functie die je keuze aanneemt, zolang jij aan de beurt bent
  Object.assign(B, { doel: doelVan(B.g, B.ik)?.id, gekozen: false, vriend: null, beurtVan: B.g.beurt, wachten: null });
  // waar je op mikt (spel/regels.js: ZONES); de rij bovenin de aanvallen zet hem (kies({ mik }))
  B.mik = "romp";
  const kies = (a) => { if (a?.doel) return kiesDoel(a.doel); if (a === "buidel") return B.wachten && openBuidel(B.scherm, nuOpties(), (k) => B.wachten?.(k)); if (a?.mik) { B.mik = a.mik; if (B.wachten) knoppen(true); return; } B.wachten?.(a); };
  const nuOpties = () => {
    const o = { ...opties(B.g, B.IK, B.doel, B.mik, B.vriend), mik: B.mik }; const vak = buidelOptie(o); if (vak) o.buidel = vak;
    if (B.ploeg) o.doelen = vijanden(B.g, B.ik).map((x) => ({ id: x.id, naam: x.naam, hp: x.hp, maxHp: x.maxHp, afstand: afstand(B.ik, x), ver: afstand(B.ik, x) > B.ik.W.bereik, samen: samenspel(B.g, B.ik, x), aan: x.id === B.doel }));
    return o;
  };
  const knoppen = (aan) => B.H.knoppen(aan, nuOpties());
  // wie je zet raakt: je doelwit, of bij dekken en helpen een bondgenoot
  const doelBij = (a) => opties(B.g, B.IK, B.doel, null, B.vriend)[a]?.doel ?? B.doel;
  const zoneBij = (a) => (AANVALLEN[a] || VAARDIGHEDEN[a] || a === "schiet" ? { zone: B.mik } : {});
  // een ander doelwit: tikken op een vijand (ook als je nog niet aan de beurt bent), of Tab. Een
  // bondgenoot aantikken = die dek of help je.
  function kiesDoel(id) {
    const x = B.g.s[id]; if (!x || B.g.klaar || id === B.IK) return;
    if (x.team === B.ik.team) { B.vriend = id; B.roep(x.hp > 0 ? `Wie je dekt: ${x.naam}` : `Wie je helpt: ${x.naam}`); }
    else if (x.hp > 0) { B.doel = id; B.gekozen = true; }
    B.hudBij(); if (B.wachten) knoppen(true);
  }
  const kiesSpeler = () => new Promise((res) => {
    // koos je zelf niemand, dan is je doelwit wie het dichtst bij staat
    if (!B.gekozen) { B.doel = doelVan(B.g, B.ik)?.id ?? B.doel; B.hudBij(); }
    knoppen(true); B.lessen?.beurt(nuOpties()); B.wachten = (a) => { B.wachten = null; B.lessen?.gekozen(a); knoppen(false); res(a); }; });
  Object.assign(B, { kies, kiesDoel, doelBij, zoneBij, kiesSpeler });
}

// Tikken in het beeld en de toetsen (pas als alles er staat).
export function luister(B) {
  // tikken in het beeld: de strijder die er het dichtst bij staat (de figuren zelf overlappen elkaar)
  if (B.ploeg) B.stage.addEventListener("click", (e) => {
    if (B.gesleept || B.stage.classList.contains("verborgen") || e.target.closest("button, .lijst, .zij, .pub, .verloop, .kreten, .pauze")) return;
    const r = B.stage.getBoundingClientRect(), k = r.height / 360, px = (e.clientX - r.left) / k, py = (e.clientY - r.top) / k;
    const raak = Object.keys(B.F).filter((id) => id !== B.IK && (B.g.s[id].hp > 0 || B.g.s[id].team === B.ik.team)).map((id) => {
      const groot = B.g.s[id].grootte > 1 ? 2.4 : 1, voet = B.ruimte.boven(B.F[id]), top = B.ruimte.boven(B.F[id], 200 * Math.min(1.4, groot));
      return { id, d: Math.abs(voet.x - px) / (groot * voet.s) + (py < top.y - 25 || py > voet.y + 25 ? 1e3 : 0) };
    }).filter((x) => x.d < 46).sort((p, q) => p.d - q.d)[0];
    if (raak) { S.speel("klik", { vol: 0.35 }); B.kiesDoel(raak.id); }
  });
  const opToets = (e) => {
    if (e.key.toLowerCase() === "l" && B.begonnen && !B.stage.classList.contains("verborgen") && !B.g.klaar && !bovensteLaag()) return B.toonVeld();
    if (bovensteLaag()) return;                            // een venster open: dan kies je niets per ongeluk
    if (e.key.toLowerCase() === "c" && B.kreten) return B.kreten.wissel();
    if (e.key.toLowerCase() === "v") return B.wisselTempo();
    if (e.key.toLowerCase() === "z" && B.wachten) { const z = Object.keys(ZONES); B.kies({ mik: z[(z.indexOf(B.mik) + 1) % z.length] }); return; }
    if (e.key === "Tab" && !B.g.klaar) { const v = vijanden(B.g, B.ik); if (v.length > 1) { e.preventDefault(); B.kiesDoel(v[(v.findIndex((x) => x.id === B.doel) + 1) % v.length].id); } return; }
    // 4, 5, 6 …: je vaardigheden, in de volgorde van de knoppen
    const o = opties(B.g, B.IK, B.doel, null, B.vriend), v = /^[4-9]$/.test(e.key) ? vaardigheden(o)[+e.key - 4]?.[0] : null;
    // lopen gaat in de richting van het scherm (sta je rechts, of kijk je van achteren, dan is links vooruit)
    const a = v ?? loopZet(TOETSEN[e.key.toLowerCase()], (B.ik.team === "b") !== (B.ruimte.kant() < 0)); if (a === "buidel" && buidelOptie(o)?.mag) return B.kies(a); if (a && B.wachten && o[a]?.mag) { e.preventDefault(); B.wachten(a); }
  };
  addEventListener("keydown", opToets);
  bijVertrek(() => removeEventListener("keydown", opToets));
}
