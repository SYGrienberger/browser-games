// Waar de camera staat. Zelf draaien kan altijd: slepen over het beeld (of de toetsen , en .), dubbeltikken zet hem weer
// recht. Met de cameraknop (O) staat de regie aan: dan zoekt hij zelf de mooiste hoek bij wat er gebeurt, en laat hij je
// even met rust zodra je zelf draait. Onthouden per apparaat (kern/instellingen.js: regie).
//
// Een nieuw shot: een regel in SHOTS. kant is 1 als het om ploeg a gaat en -1 voor ploeg b, t de tijd in seconden,
// nr telt de zetten (voor afwisseling). Het geeft hoek (0 = recht van voren), hoog (van boven) en nabij (1 = passend).
import { bijVertrek } from "../../kern/schermen.js";
import { instelling, zet } from "../../kern/instellingen.js";
import { drukknop } from "../../ui/onderdelen.js";
import { SCHUIN, AFSTAND, BRAND, GRAAD, VOET_Y } from "../../kern/ruimte/lens.js";
import { PX_PER_M } from "../../spel/pixel.js";

const sin = Math.sin, klem = (v, a, b) => Math.max(a, Math.min(b, v));
const SHOTS = {
  recht: ({ t }) => ({ hoek: 5 * sin(t / 5), hoog: SCHUIN }),
  verhaal: ({ t }) => ({ hoek: 11 * sin(t / 7), hoog: SCHUIN - 1 }),                     // iemand praat: rustig, bijna recht
  kiezen: ({ kant, t }) => ({ hoek: -kant * 26 + 14 * sin(t / 6), hoog: SCHUIN + 1 }),   // over jouw schouder, langzaam heen en weer
  wacht: ({ kant, t }) => ({ hoek: -kant * 18 + 10 * sin(t / 5), hoog: SCHUIN }),
  slag: ({ kant, nr }) => [{ hoek: -kant * 52, hoog: 10 }, { hoek: kant * 34, hoog: 8 }, { hoek: -kant * 20, hoog: 20 }][nr % 3],
  schot: ({ kant }) => ({ hoek: -kant * 64, hoog: 12 }),                                 // achter de schutter, met de baan mee
  spreuk: ({ kant, nr }) => (nr % 2 ? { hoek: -kant * 46, hoog: 16 } : { hoek: kant * 30, hoog: 9 }),
  baas: ({ kant, t }) => ({ hoek: -kant * 40 + 5 * sin(t / 3), hoog: 7 }),               // laag, zodat hij boven je uit torent
  slot: ({ kant, t0, t }) => ({ hoek: -kant * 44 + (t - t0) * 14, hoog: 7 }),            // de laatste klap (nadruk.js): laag en dichtbij
  neer: ({ kant, t0, t }) => ({ hoek: -kant * 20 + (t - t0) * 16, hoog: 15 }),           // rond wie er nog staat
};
const RUST = 6000, MARGE = 0.85;                          // RUST: zo lang blijft hij van je af nadat je zelf draaide

export function maakRegie(B) {
  const { L } = B.ruimte, S = { hoek: 0, hoog: SCHUIN };   // S: waar hij heen wil
  let ver = 0, kijk = null, shot = "recht", kant = 1, nr = 0, t0 = 0, jij = -1e9, vast = null, snel = 0, begonnen = false;
  // zonder eigen keuze staat de regie aan, behalve als je apparaat om minder beweging vraagt
  const aan = () => instelling("regie") ?? !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const knop = drukknop({ klas: "tempoknop regieknop", naam: "Camera draait vanzelf", titel: "Camera draait vanzelf mee (O). Zelf draaien kan altijd: sleep over het beeld", onclick: () => B.wisselRegie() });
  const toon = () => { knop.textContent = aan() ? "↻ AUTO" : "↻ ZELF"; knop.classList.toggle("aan", aan()); knop.setAttribute("aria-pressed", String(aan())); };
  B.wisselRegie = () => { zet("regie", !aan()); jij = -1e9; if (!aan()) Object.assign(S, { hoek: rondaf(L.hoek), hoog: SCHUIN }); toon(); };
  toon(); if (!B.zonderKnop) B.stage.append(knop);
  const rondaf = (h) => (Math.abs(h) < 12 ? 0 : h);

  // draai zelf: dx en dy in podiumpixels
  function draai(dx, dy, nu = performance.now()) {
    jij = nu; S.hoek -= dx * 0.42; S.hoog = klem(S.hoog + dy * 0.16, 3, 42); snel = 1;
  }
  const recht = () => { jij = performance.now(); Object.assign(S, { hoek: Math.round(L.hoek / 360) * 360, hoog: SCHUIN }); snel = 0; };

  // Zo ver weg dat iedereen erop staat, met plek voor hun wapens en hun hoofd.
  function passend(wie) {
    if (B.kader) return B.kader;
    const half = L.breed / 2 - 26 - Math.abs(L.schuif), xs = wie.map((f) => klem((f.x - B.BREED / 2) / PX_PER_M, -B.BREED / 2 / PX_PER_M - 0.3, B.BREED / 2 / PX_PER_M + 0.3));
    const mx = (Math.min(...xs) + Math.max(...xs)) / 2, zs = wie.map((f) => f.z ?? 0), mz = (Math.min(...zs) + Math.max(...zs)) / 2;
    let ver = AFSTAND / (L.breed < 640 ? 1.15 : 1);
    const sh = sin(L.hoek * GRAAD), ch = Math.cos(L.hoek * GRAAD);
    wie.forEach((f, i) => {
      const dx = xs[i] - mx, dz = zs[i] - mz, opzij = Math.abs(dx * ch - dz * sh), voor = dx * sh + dz * ch, groot = (f.rig.schaduw ?? 70) / 70;
      ver = Math.max(ver, voor + ((opzij + MARGE * groot) * BRAND) / half, voor + (2.15 * Math.min(1.7, Math.max(1, groot * 0.8)) * BRAND) / (B.ploeg ? 205 : 245));
    });
    // wie vooraan staat, houdt zijn voeten in beeld: dan schuift alles een stukje omhoog
    const zak = Math.max(...wie.map((f, i) => { const voor = (xs[i] - mx) * sh + ((f.z ?? 0) - mz) * ch; return (voor * sin(L.hoog * GRAAD) * BRAND) / (ver - voor); }));
    return { mx, mz, ver, voet: Math.min(VOET_Y, Math.max(250, 344 - zak)) };
  }

  function frame(nu, dt) {
    const t = nu / 1000, verhaal = B.stage.classList.contains("verborgen"), vrij = nu - jij < RUST || !aan();
    if (vast && nu > vast) { vast = null; shot = "wacht"; }
    const s = verhaal ? "verhaal" : !vast && B.wachten ? "kiezen" : !B.begonnen ? "recht" : shot;
    if (!vrij) {
      const w = verhaal && kijk && nu < kijk.tot ? kijk : SHOTS[s]({ kant: s === "kiezen" ? (B.ik.team === "a" ? 1 : -1) : kant, t, t0, nr });
      // de kortste weg erheen, ook als je zelf een paar keer rond bent geweest
      S.hoek = w.hoek + Math.round((L.hoek - w.hoek) / 360) * 360; S.hoog = w.hoog; snel = 0;
    }
    const k = 1 - Math.exp(-dt * (vrij && snel ? 16 : s === "neer" ? 2 : 2.6)), stap = vrij && snel ? 1e9 : 95 * dt;
    L.hoek += klem((S.hoek - L.hoek) * k, -stap, stap); L.hoog += klem((S.hoog - L.hoog) * k, -stap, stap); L.stel();
    // wie er nog toe doet: iedereen die staat, en je eigen mensen; in een verhaal iedereen die er is
    const inBeeld = (f) => f.x > -40 && f.x < B.BREED + 40 && f.canvas.style.display !== "none";
    const wie = verhaal ? B.figs.filter(inBeeld) : Object.entries(B.F).filter(([id, f]) => (B.g.s[id].hp > 0 || B.g.s[id].team === B.ik.team) && inBeeld(f)).map(([, f]) => f);
    const p = passend(wie.length ? wie : Object.values(B.F)), z = begonnen ? 1 - Math.exp(-dt * 3.4) : 1; begonnen = true;
    L.tx += (p.mx - L.tx) * z; L.tz += (p.mz - L.tz) * z; ver += (p.ver - ver) * z; L.ver = ver * (1 - (B.nadruk?.dichtbij(nu, dt) ?? 0)); L.voet += (p.voet - L.voet) * z; L.schuif += ((B.schuif ?? 0) - L.schuif) * z;
  }
  Object.assign(B, { regie: {
    draai, recht, frame,
    zetHoek(hoek, hoog = SCHUIN) { jij = 1e15; snel = 1; Object.assign(S, { hoek, hoog }); },      // vast (om naar te kijken: window.__B)
    kijk(hoek, hoog = SCHUIN, ms = 3500) { kijk = { hoek, hoog, tot: performance.now() + ms }; },   // even van daar (het verhaal: kern/ruimte/script.js)
    // een ander shot: bij elke zet (animaties/index.js) en aan het eind
    shot(naam, team, ms = 0) { shot = naam; kant = team === "b" ? -1 : 1; nr++; t0 = performance.now() / 1000; vast = ms ? performance.now() + ms : 1e15; },
    klaar() { if (shot !== "neer") { vast = null; shot = "wacht"; } },
  } });
  const toets = (e) => { if (e.key === "," || e.key === "<") draai(26, 0); else if (e.key === "." || e.key === ">") draai(-26, 0); else if (!B.zonderKnop && e.key.toLowerCase() === "o" && !B.stage.classList.contains("verborgen")) B.wisselRegie(); };
  addEventListener("keydown", toets); bijVertrek(() => removeEventListener("keydown", toets));
  slepen(B, { draai, recht });
}

// Slepen over het beeld draait; een tik blijft een tik (besturing.js kijkt naar B.gesleept).
function slepen(B, { draai, recht }) {
  let p = null, vorig = 0; const S = B.stage;
  S.addEventListener("pointerdown", (e) => {
    B.gesleept = false; if (e.button || !S.classList.contains("ruimte") || e.target.closest("button, a, input, .lijst, .zij, .pub, .verloop, .kreten, .pauze, .uitslag, .vraag")) return;
    p = { id: e.pointerId, x: e.clientX, y: e.clientY, ver: 0 };
  });
  const beweeg = (e) => {
    if (!p || e.pointerId !== p.id) return;
    const k = S.getBoundingClientRect().height / 360 || 1, dx = e.clientX - p.x, dy = e.clientY - p.y; p.ver += Math.abs(dx) + Math.abs(dy);
    if (p.ver > 7) { if (!B.gesleept) { B.gesleept = true; S.classList.add("draait"); } draai(dx / k, dy / k); }
    p.x = e.clientX; p.y = e.clientY;
  };
  const los = (e) => {
    if (!p || e.pointerId !== p.id) return; p = null; S.classList.remove("draait");
    const nu = performance.now(); if (!B.gesleept && e.type === "pointerup") { if (nu - vorig < 320 && !B.ploeg) recht(); vorig = nu; }
  };
  // na het slepen telt de klik niet (anders slaat de verteller een zin over)
  S.addEventListener("click", (e) => { if (B.gesleept) { B.gesleept = false; e.stopPropagation(); } }, true);
  addEventListener("pointermove", beweeg); addEventListener("pointerup", los); addEventListener("pointercancel", los);
  bijVertrek(() => { removeEventListener("pointermove", beweeg); removeEventListener("pointerup", los); removeEventListener("pointercancel", los); });
}
