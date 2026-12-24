// SPIKE. Hetzelfde gevecht als vechten3d, maar alles beweegt tegelijk. Puur: geen scherm, en toeval komt van buiten.
//   Draaien   jij draait zelf. Ursus draait langzamer dan jij om hem heen kunt lopen: daar zit je kans.
//   Klap      heeft een aanloop, een moment van raken en een nasleep. Wie voor je staat, binnen bereik, wordt geraakt.
//   Kant      van voren vangt zijn schild de helft op, in de zij doet een klap 1,5 keer zoveel en in de rug 2 keer.
//   Rondom    blijf je te lang naast of achter hem hangen, dan zwaait hij helemaal rond. Dan moet je dus weer weg.
//   Adem      slaan, blokken en duiken kosten adem. Op is op: dan moet je even wachten.
// Hoeken in graden: 0 kijkt naar +z, 90 naar +x. Afstanden in meters, tijden in seconden.
export const KLAP = {
  snel: { raak: 0.2, duur: 0.46, schade: 6, adem: 14, reik: 1.8, boog: 50 }, zwaar: { raak: 0.5, duur: 0.95, schade: 17, adem: 34, reik: 2, boog: 55 },
  zwaai: { raak: 0.75, duur: 1.5, schade: 14, reik: 2.1, boog: 65 }, uithaal: { raak: 1.05, duur: 2.3, schade: 30, reik: 3.1, boog: 24 },
  rondom: { raak: 0.65, duur: 1.45, schade: 16, reik: 2.2, boog: 180 },
};
export const DUIK = { duur: 0.38, snel: 7.5, adem: 26, veilig: 0.3 }, RAND = 8.1, LOOP = 2.7;
const D = Math.PI / 180, cap = (v, a, b) => Math.min(b, Math.max(a, v));
export const scheef = (van, naar) => ((((naar - van) % 360) + 540) % 360) - 180;
export const afstand = (a, b) => Math.hypot(b.x - a.x, b.z - a.z), hoekNaar = (a, b) => Math.atan2(b.x - a.x, b.z - a.z) / D;
export const kantVan = (doel, van) => { const h = Math.abs(scheef(doel.hoek, hoekNaar(doel, van))); return h < 50 ? "voor" : h < 130 ? "zij" : "rug"; };

export function nieuw(rnd = Math.random) {
  const s = (id, hp, z, hoek) => ({ id, hp, max: hp, x: 0, z, hoek, adem: 100, doet: null, duik: null, blokt: false, wankel: 0, loopt: 0 });
  return { rnd, t: 0, klaar: null, jij: s("jij", 80, -2.6, 0), hij: { ...s("hij", 130, 2.6, 180), wacht: 1.2, zijwaarts: 1, stevig: 0, last: 0 } };
}
const vrij = (s) => !s.doet && !s.duik && s.wankel <= 0;
function schuif(s, dx, dz) { s.x += dx; s.z += dz; const r = Math.hypot(s.x, s.z); if (r > RAND) { s.x *= RAND / r; s.z *= RAND / r; } }
function raak(g, ik, doel, K, ev) {
  if (afstand(ik, doel) > K.reik || Math.abs(scheef(ik.hoek, hoekNaar(ik, doel))) > K.boog) return ev.push({ type: "mis", wie: ik.id });
  if (doel.duik && doel.duik.t < DUIK.veilig) return ev.push({ type: "ontweken", wie: doel.id });
  const kant = kantVan(doel, ik), jij = doel.id === "jij", dekt = kant === "voor" && (jij ? doel.blokt : vrij(doel));
  const n = Math.max(1, Math.round(K.schade * (jij ? 1 : { voor: 1, zij: 1.5, rug: 2 }[kant]) * (dekt ? (jij ? 0.2 : 0.5) : 1) * (0.9 + g.rnd() * 0.2)));
  doel.hp = Math.max(0, doel.hp - n);
  if (jij && dekt) { doel.adem -= K.schade * 1.1; if (doel.adem <= 0) { doel.adem = 0; doel.wankel = 0.9; doel.blokt = false; ev.push({ type: "schildweg", wie: "jij" }); } }
  else if (jij) { doel.doet = null; doel.wankel = 0.4; }
  // een zware klap naast zijn schild gooit hem uit zijn uithaal, maar niet keer op keer
  else if (K === KLAP.zwaar && !dekt && doel.stevig <= 0) { doel.doet = null; doel.wankel = 0.8; doel.stevig = 4; ev.push({ type: "wankelt", wie: "hij" }); }
  ev.push({ type: "raak", wie: ik.id, kant, dekt, schade: n, zwaar: K.schade > 15 });
  if (!doel.hp) { g.klaar = ik.id; ev.push({ type: "neer", wie: doel.id }); }
}
function slaVerder(g, s, doel, dt, ev) {
  if (!s.doet) return;
  const K = KLAP[s.doet.soort]; s.doet.t += dt;
  if (!s.doet.raak && s.doet.t >= K.raak) { s.doet.raak = true; raak(g, s, doel, K, ev); }
  if (s.doet && s.doet.t >= K.duur) s.doet = null;
}
function begin(s, soort, ev) { s.doet = { soort, t: 0, raak: false }; ev.push({ type: "begint", wie: s.id, soort }); }

// in: { voor, opzij (-1 tot 1, + is rechts), draai (graden deze stap), snel, zwaar, duik (nu ingedrukt), blok (vastgehouden) }
export function stap(g, dt, inv) {
  const ev = [], { jij, hij } = g; if (g.klaar) return ev;
  g.t += dt;
  // ---- jij
  jij.wankel -= dt; jij.hoek += inv.draai * (jij.doet ? 0.5 : 1); jij.blokt = !!inv.blok && vrij(jij) && jij.adem > 0;
  const s = Math.sin(jij.hoek * D), c = Math.cos(jij.hoek * D), l = Math.max(1, Math.hypot(inv.voor, inv.opzij)), v = inv.voor / l, o = inv.opzij / l;
  let dx = s * v - c * o, dz = c * v + s * o;
  if (vrij(jij)) {
    if (inv.duik && jij.adem >= DUIK.adem) { const stil = !inv.voor && !inv.opzij, m = Math.hypot(dx, dz) || 1; jij.adem -= DUIK.adem; jij.duik = { t: 0, x: stil ? -s : dx / m, z: stil ? -c : dz / m }; jij.blokt = false; ev.push({ type: "duikt", wie: "jij" }); }
    else for (const k of ["snel", "zwaar"]) if (inv[k] && jij.adem >= KLAP[k].adem) { jij.adem -= KLAP[k].adem; jij.blokt = false; begin(jij, k, ev); break; }
  }
  if (jij.duik) { schuif(jij, jij.duik.x * DUIK.snel * dt, jij.duik.z * DUIK.snel * dt); if ((jij.duik.t += dt) >= DUIK.duur) jij.duik = null; jij.loopt = 1; }
  else { const m = jij.wankel > 0 ? 0 : LOOP * (jij.doet ? 0.25 : jij.blokt ? 0.5 : v < 0 ? 0.7 : 1); schuif(jij, dx * m * dt, dz * m * dt); jij.loopt = Math.hypot(dx, dz) * m; }
  if (vrij(jij)) jij.adem = Math.min(100, jij.adem + (jij.blokt ? 8 : 30) * dt);
  slaVerder(g, jij, hij, dt, ev);
  if (!g.klaar) { brein(g, dt, ev); slaVerder(g, hij, jij, dt, ev); }
  // ---- niet door elkaar heen
  const d = afstand(jij, hij); if (d < 0.95) { const k = (0.95 - d) / (d || 1), x = (jij.x - hij.x) * k || 0.01, z = (jij.z - hij.z) * k; schuif(jij, x, z); }
  return ev;
}
function brein(g, dt, ev) {
  const { hij, jij } = g, ver = afstand(hij, jij), mis = scheef(hij.hoek, hoekNaar(hij, jij)), draai = (snel) => { hij.hoek += cap(mis, -snel * dt, snel * dt); };
  hij.wankel -= dt; hij.wacht -= dt; hij.stevig -= dt; hij.loopt = 0;
  if (hij.wankel > 0) return;
  if (hij.doet) {                      // eerst richt hij nog mee, daarna ligt de klap vast: dat is het moment om opzij te gaan
    const K = KLAP[hij.doet.soort], deel = hij.doet.t / K.raak; if (deel < 0.55) draai(50);
    if (hij.doet.soort === "uithaal" && deel > 0.7 && deel < 1 && ver > 1.2) schuif(hij, Math.sin(hij.hoek * D) * 2.6 * dt, Math.cos(hij.hoek * D) * 2.6 * dt);
    return;
  }
  draai(64); hij.last = Math.abs(mis) > 55 && ver < 2.4 ? hij.last + dt : Math.max(0, hij.last - dt);
  if (hij.last > 0.55) { hij.last = 0; hij.wacht = 1.9; begin(hij, "rondom", ev); return; }
  const recht = Math.abs(mis) < 25;
  if (hij.wacht <= 0 && recht && ver < 2.9) { const u = ver > 1.9 || g.rnd() < 0.35; begin(hij, u ? "uithaal" : "zwaai", ev); hij.wacht = KLAP[hij.doet.soort].duur + 0.35 + g.rnd() * 0.8; if (g.rnd() < 0.4) hij.zijwaarts *= -1; return; }
  const v = ver > 1.8 ? 1.7 : 0, z = 0.45 * hij.zijwaarts, a = hij.hoek * D; if (Math.abs(mis) > 80) return;
  schuif(hij, (Math.sin(a) * v + Math.cos(a) * z) * dt, (Math.cos(a) * v - Math.sin(a) * z) * dt); hij.loopt = Math.hypot(v, z);
}
