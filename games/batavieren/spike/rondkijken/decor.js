// Drie decors voor de spike: wat we nu hebben, de goedkope weg en de dure weg.
import * as THREE from "three";
import plaat from "../../public/bg/colonia-arena.webp?inline";

const laad = (maak) => { const t = new THREE.CanvasTexture(document.createElement("canvas")); Object.assign(t, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, wrapS: THREE.MirroredRepeatWrapping, wrapT: THREE.MirroredRepeatWrapping }); maak(t); return t; };
// een stuk van de plaat (y en h in pixels van 1280×720)
const uitPlaat = (y, h) => laad((t) => { const i = new Image(); i.onload = () => { t.image.width = 1280; t.image.height = h; t.image.getContext("2d").drawImage(i, 0, -y); t.dispose(); t.needsUpdate = true; }; i.src = plaat; });
export const teken = (b, h, f) => laad((t) => { t.image.width = b; t.image.height = h; f(t.image.getContext("2d")); t.needsUpdate = true; });
let z = 7; const rnd = () => ((z = (z * 16807) % 2147483647) / 2147483647), kies = (l) => l[Math.floor(rnd() * l.length)];
const doos = (g, m, b, h, d, x, y, zz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(b, h, d), m); o.position.set(x, y, zz); g.add(o); return o; };
const ring = (g, m, r1, r2, y1, y2, n = 48) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, Math.max(0.001, y2 - y1), n, 1, true), m); o.position.y = (y1 + y2) / 2; g.add(o); return o; };
const schijf = (g, m, r, y = 0) => { const o = new THREE.Mesh(new THREE.CircleGeometry(r, 48), m); o.rotation.x = -Math.PI / 2; o.position.y = y; g.add(o); return o; };
const lucht = (g, B) => ring(g, B.verf("#ffffff", { plat: true, maal: [6, 1], map: teken(128, 96, (c) => { ["#3f8fd8", "#58a4e2", "#78b8ea", "#9accf0", "#bfe0f4"].forEach((k, i) => { c.fillStyle = k; c.fillRect(0, i * 20, 128, 20); }); c.fillStyle = "#fff"; for (let i = 0; i < 5; i++) { const x = rnd() * 100, y = 30 + rnd() * 40; c.fillRect(x, y, 22, 4); c.fillRect(x + 5, y - 3, 11, 3); } }) }), 40, 40, -2, 30);

function plat(B) {      // één plaat achter de vechters, zoals het spel nu werkt; de grond op de plaat loopt gewoon door
  const g = new THREE.Group(), o = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 6.41), B.verf("#ffffff", { plat: true, map: uitPlaat(0, 720) })); o.position.set(0, 1.8, -3.2); g.add(o);
  schijf(g, B.verf("#ffffff", { plat: true, map: uitPlaat(490, 220), maal: [1, 3] }), 3.2, -0.01); return g;
}
function doek(B) {      // de bovenkant van dezelfde plaat rondom, om en om gespiegeld, met de grond van de plaat eronder
  const g = new THREE.Group(); ring(g, B.verf("#ffffff", { plat: true, map: uitPlaat(0, 462), maal: [4, 1] }), 11, 11, 0, 6.3, 64);
  schijf(g, B.verf("#ffffff", { plat: true, map: uitPlaat(490, 220), maal: [3, 11] }), 11.1); lucht(g, B); return g;
}
function arena(B) {     // echt gebouwd: wand, poorten, vaandels, tribunes met publiek, zuilen en een zonnedoek
  const g = new THREE.Group();
  const zand = teken(128, 128, (c) => { c.fillStyle = "#e2b468"; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 900; i++) { c.fillStyle = kies(["#d6a456", "#ecc47c", "#cf9a4c", "#f2d08c"]); c.fillRect(rnd() * 128, rnd() * 128, 2 + rnd() * 5, 1); } });
  const steen = teken(64, 32, (c) => { c.fillStyle = "#a89a88"; c.fillRect(0, 0, 64, 32); for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const x = k * 16 + (r % 2) * 8; c.fillStyle = kies(["#b0a290", "#9e907e", "#a89a88", "#b8aa96"]); c.fillRect(x, r * 8, 15, 7); if (x > 48) c.fillRect(x - 64, r * 8, 15, 7); } c.fillStyle = "#7c6e62"; for (let r = 0; r < 4; r++) c.fillRect(0, r * 8 + 7, 64, 1); });
  const volk = teken(256, 60, (c) => { c.fillStyle = "#4a3a3a"; c.fillRect(0, 0, 256, 60); for (let r = 0; r < 6; r++) { c.fillStyle = "#857868"; c.fillRect(0, r * 10 + 9, 256, 1); for (let x = 0; x < 256; x += 6) { if (rnd() < 0.08) continue; const y = r * 10 + 1 + Math.floor(rnd() * 2); c.fillStyle = kies(["#b8323a", "#d9b44a", "#3f6f9f", "#e4dcc6", "#4f8f56", "#7a4a8a", "#c8743a"]); c.fillRect(x, y + 3, 5, 6); c.fillStyle = kies(["#e9b48a", "#c98a5a", "#8a5a3a"]); c.fillRect(x + 1, y, 3, 3); c.fillStyle = kies(["#3a2a1a", "#6a4426", "#d9b46a", "#2b1b17"]); c.fillRect(x + 1, y - 1, 3, 1); } } });
  const vaan = teken(24, 48, (c) => { c.fillStyle = "#a8242c"; c.fillRect(0, 0, 24, 48); c.fillStyle = "#e8b830"; for (const [x, y, b, h] of [[0, 0, 24, 2], [0, 42, 24, 2], [0, 0, 1, 44], [23, 0, 1, 44], [11, 10, 2, 16], [5, 12, 14, 3], [3, 10, 3, 3], [18, 10, 3, 3], [8, 26, 8, 2]]) c.fillRect(x, y, b, h); for (let x = 0; x < 24; x += 3) c.fillRect(x, 44, 2, 4); });
  const strepen = teken(16, 4, (c) => { c.fillStyle = "#b8323a"; c.fillRect(0, 0, 8, 4); c.fillStyle = "#ecdcb8"; c.fillRect(8, 0, 8, 4); });
  schijf(g, B.verf("#ffffff", { plat: true, map: zand, maal: [9, 9] }), 9.1);
  ring(g, B.verf("#ffffff", { map: steen, maal: [22, 2] }), 9, 9, 0, 2.3); const lijst = B.verf("#cbbda6"); ring(g, lijst, 8.85, 8.85, 2.15, 2.4); ring(g, lijst, 8.85, 9.3, 2.4, 2.41);
  ring(g, B.verf("#ffffff", { plat: true, map: volk, maal: [8, 1] }), 9.4, 13, 2.4, 5.6, 240); ring(g, B.verf("#ffffff", { map: steen, maal: [30, 1] }), 13, 13, 5.6, 6.3);
  const zuil = B.verf("#d8ccb8"), donker = B.verf("#241a1a", { plat: true }), hout = B.verf("#6a4426"), goud = B.verf("#e8b830"), vuur = B.verf("#ff9a3a", { plat: true }), geel = B.verf("#ffe07a", { plat: true }), rood = B.verf("#ffffff", { map: vaan });
  const N = 24;
  for (let i = 0; i < N; i++) {
    const s = new THREE.Group(); s.rotation.y = (i / N) * Math.PI * 2; g.add(s);
    if (i % 6 === 0) {                                  // een poort
      doos(s, zuil, 3, 3, 0.5, 0, 1.5, -8.9); doos(s, donker, 1.9, 2.2, 0.06, 0, 1.1, -8.62); for (let k = -4; k <= 4; k++) doos(s, hout, 0.07, 2.2, 0.05, k * 0.21, 1.1, -8.56); for (const y of [0.5, 1.1, 1.7]) doos(s, hout, 1.9, 0.07, 0.05, 0, y, -8.54);
      for (const x of [-1.25, 1.25]) { doos(s, zuil, 0.36, 2.7, 0.36, x, 1.35, -8.45); doos(s, goud, 0.5, 0.14, 0.5, x, 2.75, -8.45); doos(s, vuur, 0.24, 0.34, 0.24, x, 3, -8.45); doos(s, geel, 0.12, 0.2, 0.12, x, 3.2, -8.45); }
    } else if (i % 2) { doos(s, zuil, 0.45, 2.5, 0.35, 0, 1.25, -8.85); } else { const v = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.8), rood); v.position.set(0, 1.25, -8.8); s.add(v); }
    doos(s, zuil, 0.32, 2, 0.32, 0, 7.2, -12.9);
  }
  ring(g, lijst, 12.8, 12.8, 8.2, 8.6); ring(g, B.verf("#ffffff", { map: strepen, maal: [28, 1] }), 12.9, 9.2, 8.6, 9.7); lucht(g, B); return g;
}
export const DECORS = {
  plat: { naam: "Plaat zoals nu", maak: plat, uitleg: "De achtergrond van nu is één platte plaat. Zodra je draait, zie je dat het een bordje is." },
  doek: { naam: "Plaat rondom", maak: doek, uitleg: "Dezelfde plaat, gespiegeld en rondom gebogen. Weinig werk per gevecht, maar de poort komt vier keer terug." },
  arena: { naam: "Echte 3D-arena", maak: arena, uitleg: "Een nagebouwde arena. Sleep om rond te kijken; knijp of scrol om dichterbij te komen." },
};
