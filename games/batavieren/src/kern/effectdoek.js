// Een doek over de wereld van een gevecht voor grote effecten: vuur, bliksem, wortels, raven. Hij is half zo fijn als
// het podium, dus alles wordt vanzelf pixelwerk.
//
//   const D = effectdoek(B);
//   await D.laag(600, (P, t) => P.lijn(…));      ms lang elk beeld opnieuw tekenen, t van 0 naar 1
//   D.strooi(20, (i) => ({ x, y, vx, vy, g, leef, kleur, maat, wrijf }));   losse deeltjes (snelheid per seconde)
//
// Alle plekken en maten zijn podiumpixels in het vlak van het gevecht (x langs de baan, y omlaag, GROND is de vloer).
// De pen rekent ze zelf om naar waar ze in de 3D-ruimte staan (B.ruimte.effect), hoe je er ook omheen draait.
// P: stip, lijn, ring, bol, vlak en plaatje, en ruimte(x, y, z, …) voor een stip op een echt punt. Hij ruimt zichzelf op.
import { el, tempo, klok } from "./dom.js";
import { instelling } from "./instellingen.js";

let mooi = true;                                          // de instelling "mooi" (filmeffecten)
const HOOG = 360, rond = Math.round;
const willekeur = (l) => l[Math.floor(Math.random() * l.length)];

// Geeft deze kleur licht (vuur, bliksem, toverlicht)? Fel en gekleurd; wit, stof en bloed niet.
const LICHT = new Map();
const straalt = (k) => { if (!LICHT.has(k)) { const c = [1, 3, 5].map((i) => parseInt(k.slice(i, i + 2), 16) / 255), m = Math.max(...c); LICHT.set(k, k.length === 7 && m > 0.94 && m - Math.min(...c) > 0.4 && c[0] + c[1] + c[2] > 1.35); } return LICHT.get(k); };

function pen(x, R) {
  const op = (px, py, z) => R.effect(px, py, z);
  const blok = (p, kleur, maat) => { const n = Math.max(1, rond((maat * p.s) / 2)); x.fillStyle = kleur;
    if (mooi && straalt(kleur)) { const a = x.globalAlpha, g = n * 3 + 2; x.globalAlpha = a * 0.13; x.fillRect(rond(p.x / 2 - g / 2), rond(p.y / 2 - n / 2), g, n); x.fillRect(rond(p.x / 2 - n / 2), rond(p.y / 2 - g / 2), n, g); const h = n * 2 + 1; x.fillRect(rond(p.x / 2 - h / 2), rond(p.y / 2 - h / 2), h, h); x.globalAlpha = a; }   // bloom
    x.fillRect(rond(p.x / 2 - n / 2), rond(p.y / 2 - n / 2), n, n); };
  const stip = (px, py, kleur, maat = 2, z = 0) => blok(op(px, py, z), kleur, maat);
  return {
    stip,
    ruimte: (px, py, z, kleur, maat = 2) => blok(R.punt(px, py, z), kleur, maat),
    lijn(x1, y1, x2, y2, kleur, dik = 2) {
      // lange lijnen gaan de diepte in: dan om de zoveel pixels opnieuw de plek bepalen
      const a = op(x1, y1), b = op(x2, y2), n = Math.max(1, Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) / 2)), k = Math.max(1, Math.ceil(Math.abs(x2 - x1) / 40)), p = Array.from({ length: k + 1 }, (_, i) => (i === 0 ? a : i === k ? b : op(x1 + ((x2 - x1) * i) / k, y1 + ((y2 - y1) * i) / k)));
      for (let i = 0; i <= n; i++) { const u = (i / n) * k, j = Math.min(k - 1, Math.floor(u)), v = u - j, q = p[j], r = p[j + 1]; blok({ x: q.x + (r.x - q.x) * v, y: q.y + (r.y - q.y) * v, s: q.s + (r.s - q.s) * v }, kleur, dik); }
    },
    // een baan zonlicht van linksboven naar de grond (x, z), die naar beneden toe vervaagt
    baan(px, z, breed, schuin, kleur) { const a = R.punt(px - schuin, -60, z), b = R.punt(px, 318, z), q = (breed * b.s) / 4, g = x.createLinearGradient(0, a.y / 2, 0, b.y / 2); g.addColorStop(0, kleur); g.addColorStop(0.45, `${kleur}99`); g.addColorStop(1, `${kleur}00`); x.fillStyle = g; x.beginPath(); x.moveTo(a.x / 2 - q * 0.6, a.y / 2); x.lineTo(a.x / 2 + q * 0.6, a.y / 2); x.lineTo(b.x / 2 + q, b.y / 2); x.lineTo(b.x / 2 - q, b.y / 2); x.fill(); },
    // een sliert op een echt punt: breed en plat, met rafelige randen (mist)
    sliert(px, py, z, breed, hoog, kleur) { const m = R.punt(px, py, z), b = (breed * m.s) / 2, n = Math.max(1, rond((hoog * m.s) / 2)); x.fillStyle = kleur; for (let j = 0; j < n; j++) { const q = b * Math.sin(((j + 0.7) / (n + 0.4)) * Math.PI); x.fillRect(rond(m.x / 2 - q / 2 + Math.sin(j * 1.7) * 3), rond(m.y / 2 - j), rond(q), 1); } },
    // (een stuk van) een ellips; van en tot in rondjes: 0 = rechts, 0.25 = onder. Een platte ligt: die zie je van boven ronder
    ring(mx, my, rx, ry, kleur, dik = 2, van = 0, tot = 1) {
      const m = op(mx, my), a0 = rx * m.s, b0 = ry * m.s * (ry < rx * 0.4 ? R.plat() : 1), k = R.kant(), n = Math.max(8, Math.ceil(((a0 + b0) * Math.abs(tot - van) * 3.2) / 2));
      for (let i = 0; i <= n; i++) { const a = (van + ((tot - van) * i) / n) * Math.PI * 2; blok({ x: m.x + Math.cos(a) * a0 * k, y: m.y + Math.sin(a) * b0, s: m.s }, kleur, dik); }
    },
    // een bol in lagen: kleuren van buiten naar binnen; ruw: rafelige rand (vuur)
    bol(mx, my, r, kleuren, ruw = 0) { const m = op(mx, my), cx = rond(m.x / 2), cy = rond(m.y / 2); kleuren.forEach((k, i) => { const q = (r * m.s * (1 - i / kleuren.length)) / 2; x.fillStyle = k; for (let dy = -Math.ceil(q); dy <= q; dy++) { const h = Math.sqrt(Math.max(0, q * q - dy * dy)) + (ruw ? (Math.random() - 0.5) * ruw : 0); if (h > 0) x.fillRect(rond(cx - h), cy + dy, Math.max(1, rond(h * 2)), 1); } }); },
    // de wereld zelf kleurt, de effecten blijven helder
    vlak: (kleur, zicht) => R.sluier(kleur, zicht),
    // een tekening uit letters (zoals ui/pixel.js), midden op de plek; naar links gespiegeld met dir -1
    plaatje(rijen, px, py, kleuren, dir = 1, k = 1) { const m = op(px, py), w = rijen[0].length, h = rijen.length, d = dir * R.kant(), g = k * m.s, x0 = m.x / 2 - (w * g) / 2, y0 = m.y / 2 - (h * g) / 2; rijen.forEach((r, j) => { const boven = rond(y0 + j * g), hoog = rond(y0 + (j + 1) * g) - boven; for (let i = 0; i < w; i++) { const c = kleuren[r[d > 0 ? i : w - 1 - i]]; if (c) { const l = rond(x0 + i * g); x.fillStyle = c; x.fillRect(l, boven, rond(x0 + (i + 1) * g) - l, hoog); } } }); },
    zicht(a) { x.globalAlpha = Math.max(0, Math.min(1, a)); },
  };
}

export function effectdoek(B) {
  if (B.doek) return B.doek;
  const c = el("canvas", { className: "vlucht", height: HOOG / 2 }), x = c.getContext("2d"), P = pen(x, B.ruimte);
  Object.assign(c.style, { left: "0px", top: "0px", height: `${HOOG}px`, zIndex: 5 });
  // zo breed als het beeld nu is (een telefoon kan draaien)
  const pas = () => { const b = B.zicht(); if (c.width !== b / 2) { c.width = b / 2; c.style.width = `${b}px`; } };
  const lagen = new Set(); let deeltjes = [], vorige = performance.now(), loopt = false;
  const stap = (nu) => {
    const dt = Math.min(0.05, (nu - vorige) / 1000) * tempo() * (klok(nu) < 0.1 ? 0.05 : 1); vorige = nu;
    mooi = instelling("mooi"); pas(); x.clearRect(0, 0, c.width, HOOG / 2);
    for (const L of [...lagen]) { const t = Math.min(1, (nu - L.t0) / L.ms); L.f(P, Math.max(0, t)); x.globalAlpha = 1; if (t >= 1) { lagen.delete(L); L.klaar(); } }
    deeltjes = deeltjes.filter((d) => {
      if ((d.wacht -= dt) > 0) return true;
      d.oud += dt; if (d.oud >= d.leef) return false;
      d.vx *= 1 - d.wrijf * dt; d.vy = d.vy * (1 - d.wrijf * dt) + d.g * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.grond && d.y > d.grond) { d.y = d.grond; d.vy *= -0.35; d.vx *= 0.6; }
      const r = 1 - d.oud / d.leef; P.stip(d.x, d.y, d.kleuren[Math.min(d.kleuren.length - 1, Math.floor((1 - r) * d.kleuren.length))], Math.max(1, d.maat * (0.4 + 0.6 * r)), d.z);
      return true;
    });
    if (lagen.size || deeltjes.length) return requestAnimationFrame(stap);
    loopt = false; c.remove();
  };
  const start = () => { if (!loopt) { loopt = true; B.wereld.append(c); vorige = performance.now(); requestAnimationFrame(stap); } };
  return (B.doek = {
    laag: (ms, f) => new Promise((klaar) => { lagen.add({ t0: performance.now(), ms: ms / tempo(), f, klaar }); start(); }),
    // kleur: één kleur of een lijst; wisselt: loopt de lijst af terwijl het deeltje ouder wordt (vuur wordt rook)
    strooi(aantal, maak) {
      for (let i = 0; i < aantal; i++) { const d = { vx: 0, vy: 0, g: 0, wrijf: 0, leef: 0.6, maat: 4, wacht: 0, kleur: "#fff", wisselt: false, z: (Math.random() - 0.5) * 0.7, ...maak(i), oud: 0 }; d.kleuren = Array.isArray(d.kleur) ? (d.wisselt ? d.kleur : [willekeur(d.kleur)]) : [d.kleur]; deeltjes.push(d); }
      start();
    },
  });
}
// Een getal tussen a en b, voor deeltjes (alleen beeld).
export const tussen = (a, b) => a + Math.random() * (b - a);
