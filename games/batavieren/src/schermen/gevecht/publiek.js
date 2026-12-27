// Het publiek bij een gevecht (data/publiek.js: wie er staat, en bij welk gevecht). Ze staan in 3D om het veld en doen mee
// met wat er net gebeurde: juichen, joelen of schrikken. In een arena zijn het de geschilderde tribunes die bewegen.
//   B.publiek       wie er kijkt (data/publiek.js), of null
//   B.luid          of je ze ook hoort
//   B.tribune       reageer(e) na een zet, slot(winnaar), dreun(), frame(nu, dt), weg()
import { groep, los } from "../../kern/ruimte/bouw.js";
import { mens } from "../../kern/ruimte/stukken/mensen.js";
import { PX_PER_M } from "../../spel/pixel.js";
import { publiekZin, stemming } from "../../data/publiek.js";
import * as S from "../../kern/geluid.js";

const { sin, cos, abs, max, min, PI } = Math;
const DUUR = { juich: 2000, boe: 1700, schrik: 1300 };

export function maakPubliek(B) {
  const P = B.publiek, half = B.BREED / 2 / PX_PER_M, M = []; let G = null, stem = null, sterk = 0, t0 = 0, groei = 0;
  if (P && !P.plaat) {
    G = groep(null); B.ruimte.los.add(G);
    for (let i = 0; i < P.n; i++) {
      const m = mens(G, P.soort, i, P.wit), u = (i + 0.5) / P.n - 0.5, kring = P.hoe === "kring", a = PI + u * 2.7;
      m.x = kring ? -sin(a) * (half + 1.3) : u * min(P.n * 0.72, half * 2 + 1); m.z = kring ? cos(a) * 3.6 : -3 - (i % 2) * 0.55;
      m.R.rotation.y = Math.atan2(-m.x * 0.6, -m.z); M.push(m);
    }
    G.userData.voeten = M;
  }
  const zet = (s, hard) => { stem = s; sterk = hard; t0 = performance.now(); };
  const geluid = (s, vol) => S.speel(s === "schrik" ? "ooh" : s, { vol: vol * (P.plaat ? 1 : 0.35 + P.n * 0.03) });
  B.luid = !!P && !P.stil;
  B.tribune = {
    reageer(e) {
      const s = P && stemming(e, P), zin = publiekZin(e.tekst, P, s); if (zin) B.roep(zin); if (!P) return;
      const hard = min(1, 0.35 + abs(e.delta) / 25);
      if (P.stil) { if (hard > 0.7) zet("schrik", hard * 0.6); return; }
      zet(s, hard); geluid(s, hard);
      if (s === "juich" && (abs(e.delta) >= 10 || e.tekst.includes("Kritieke"))) B.confetti(min(60, 10 + abs(e.delta) * 2));
    },
    // een raidbaas slaat de grond stuk
    dreun() { if (P) zet("schrik", 1); },
    // iemand gaat neer of wint
    slot(winnaar) { if (!P || P.stil) return; const s = !P.voor || P.voor === winnaar ? "juich" : P.plaat ? "boe" : "schrik"; zet(s, 1); geluid(s, 1); if (s === "juich") B.confetti(60); },
    frame(nu, dt) {
      const k = stem ? 1 - (nu - t0) / DUUR[stem] : 0; if (k <= 0) stem = null;
      const s = stem ? sterk * min(1, k * 3) : 0, t = nu / 1000;
      if (P?.plaat) { B.ruimte.D.licht.juich = stem === "juich" ? s : stem ? s * 0.3 : 0; return; }
      if (!G) return;
      // zet het verhaal zelf mensen neer (data/draaiboek/), dan gaan deze zolang weg; en ook als de camera achter ze staat
      const plek = ![...B.script.dingen.values()].some((D) => D.e.ding === "menigte" && !D.klaarmee) && B.ruimte.L.voor(0, -3) < 1.5;
      groei = max(0, min(1, groei + (plek ? dt : -dt) * 3)); G.visible = groei > 0.02;
      for (const { R, A, x, z, i } of M) {
        const f = los(i) * 6; let y = 0, dz = 0, arm = 0.15 + sin(t * 1.2 + f) * 0.05;
        if (stem === "juich") { y = abs(sin(t * 6 + f)) * 0.17 * s; arm += (2.5 + sin(t * 9 + f) * 0.25 - arm) * min(1, s * 1.6) * (los(i, 2) < 0.35 + s ? 1 : 0.15); }
        else if (stem === "boe") arm = 0.5 * s + abs(sin(t * 7 + f)) * 0.5 * s;
        else if (stem === "schrik") { dz = -0.35 * s; arm += 0.7 * s; }
        R.position.set(x, y, z + dz); R.scale.setScalar(max(0.001, groei) * (R.userData.maat ?? 1)); A[0].rotation.z = -arm; A[1].rotation.z = arm;
      }
    },
    // een andere plek in het verhaal: daar staan ze niet
    weg() { G?.removeFromParent(); G = null; B.ruimte.D.licht.juich = 0; },
  };
}
