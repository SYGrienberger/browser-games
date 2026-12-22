// Het toneel voor een gevecht met een raidbaas: de speler links, de baas rechts en de effecten ertussen in één
// 3D-wereld, op de maten van het podium (640 × 360 pixels, voeten op y = 318). Een gewoon gevecht tekent elke
// strijder apart (podium.js); hier grijpen, slikken en bedelven ze elkaar, dus dat kan niet.
// Nog nergens aangesloten: zie docs/raidbazen.md.
//
//   const T = new Baastoneel("moerwortel", lookSpeler());       // derde argument: een eigen achtergrond (img of canvas)
//   T.begin("wortelgreep");  of  T.val({ soort: "zwaar" });     // de baas valt aan, of de speler
//   elke frame: T.stap(seconden); T.teken(canvas);              // T.roep: teksten in beeld, T.bezig: null als hij klaar is
//   T.weg();
import { buildFigure, applyPose, POSES, walkPose, makeRenderer, BOUW } from "../spel/figuur.js";
import { PX_PER_M } from "../spel/pixel.js";
import { WAPENS } from "../spel/regels.js";
import { aanvalVan } from "../spel/aanvallen.js";
import { BAASAANVALLEN, HX, HZ, VUUR, BLIKSEM, MODDER, STOF, tussen, klem, glad } from "../spel/baasaanvallen.js";
import { BAZEN, wortel, reuzenknots } from "../spel/raidbazen.js";
import { maakSlag } from "./slag.js";
import { decor } from "./baasdecor.js";

const { THREE, mat, nummerDeel, cyl, ball, add, D } = BOUW, V = THREE.Vector3;
const naarX = (x) => (x - 320) / PX_PER_M, VERLOOP = { hard: (t) => t * t * t, uit: (t) => 1 - (1 - t) ** 3, lijn: (t) => t, zacht: glad };
export const meng = (a, b, t) => (typeof a === "number" ? a + ((b ?? 0) - a) * t : Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : Object.fromEntries(Object.keys({ ...a, ...b }).map((k) => [k, meng(a[k] ?? 0, b[k] ?? 0, t)])));
const kopie = (o) => structuredClone(o);

let R = null; const tekenaar = () => (R ??= makeRenderer(360, 640, 360 / PX_PER_M, (180 - 42) / PX_PER_M, -0.04));

// sleutels: [tijd, stukje houding, verloop]; elk stukje komt bovenop het vorige. Aan het eind terug naar rust.
function spoor(sleutels, rust, duur) {
  const k = []; let nu = kopie(rust); for (const [t, h, v] of sleutels ?? []) { nu = { ...nu, ...h, ...(typeof h.p === "string" ? { p: POSES[h.p] } : null) }; k.push([t, nu, v]); } k.push([duur, rust]);
  return (t) => { let t0 = 0, van = rust; for (const [tijd, naar, v] of k) { if (t <= tijd) return meng(van, naar, tijd > t0 ? VERLOOP[v ?? "zacht"]((t - t0) / (tijd - t0)) : 1); t0 = tijd; van = naar; } return kopie(rust); };
}

// Lichtpuntjes en brokjes: elk een vierkantje van een paar pixels.
class Deeltjes {
  constructor(n = 1600) {
    this.n = n; this.lijst = []; const g = (this.g = new THREE.BufferGeometry());
    for (const [k, m] of [["position", 3], ["kl", 3], ["oud", 1], ["maat", 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * m), m));
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({ blending: THREE.NoBlending,
      vertexShader: "attribute float oud, maat; attribute vec3 kl; varying float o; varying vec3 k; void main(){ o = oud; k = kl; gl_PointSize = max(1., maat); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "varying float o; varying vec3 k; void main(){ vec2 p = mod(floor(gl_FragCoord.xy), 2.); float d = p.x + p.y * 2.; d = d < .5 ? .2 : d < 1.5 ? .7 : d < 2.5 ? .95 : .45; if (o > d) discard; gl_FragColor = vec4(k, 254. / 255.); }" })); this.mesh.frustumCulled = false;
  }
  bij(p, v, leven, maat, kleuren, zwaar = 0, mist = false) { if (this.lijst.length < this.n) this.lijst.push({ p: new V(p.x, p.y, p.z), v, t: 0, leven, maat, kleuren, zwaar, mist }); }
  stap(dt) { this.lijst = this.lijst.filter((d) => (d.t += dt) < d.leven); for (const d of this.lijst) { d.v.y -= d.zwaar * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < 0.02 && d.v.y < 0) { d.p.y = 0.02; d.v.multiplyScalar(0); } } }
  zet() {
    const a = this.g.attributes; this.lijst.forEach((d, i) => { const t = d.t / d.leven, k = rgb(d.kleuren[Math.min(d.kleuren.length - 1, Math.floor(t * d.kleuren.length))]); a.position.setXYZ(i, d.p.x, d.p.y, d.p.z); a.kl.setXYZ(i, ...k); a.oud.setX(i, d.mist ? 0.15 + t * 0.75 : 0); a.maat.setX(i, Math.ceil(d.maat * (d.mist ? 0.6 + t : 1 - t * 0.7))); });
    this.g.setDrawRange(0, this.lijst.length); for (const k in a) a[k].needsUpdate = true;
  }
}
const kl = {}; const rgb = (h) => (kl[h] ??= [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));

// Een golf: een omkrullend profiel, langs de diepte uitgetrokken.
function golf(diep, licht, schuim) {
  const s = new THREE.Shape(); s.moveTo(1.1, -0.1); s.bezierCurveTo(0.6, 0.2, 0.5, 1.0, -0.1, 1.35); s.bezierCurveTo(-0.5, 1.5, -0.85, 1.2, -0.75, 0.95); s.bezierCurveTo(-0.5, 1.12, -0.25, 0.9, -0.3, 0.5); s.bezierCurveTo(-0.35, 0.2, -0.6, 0, -0.9, -0.1); s.closePath();
  const g = new THREE.Group(), stuk = (k, m, z, dz) => { const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: dz, bevelEnabled: false, curveSegments: 7 }), mat(m)); o.scale.set(k, k, 1); o.position.set((1 - k) * 0.5, 0, z); g.add(o); };
  stuk(0.8, diep, -1.1, 0.5); stuk(1, licht, -0.6, 0.7); stuk(0.9, diep, 0.1, 0.5); stuk(0.6, licht, 0.6, 0.35);
  for (let i = 0; i < 9; i++) g.add(ball(tussen(0.08, 0.15), mat(schuim), -0.72 + Math.random() * 0.4, 1.1 + Math.random() * 0.25, -0.6 + i * 0.13, 7, 5)); nummerDeel(g, 5); g.visible = false; return g;
}
function plas(kleur, rand) { const g = new THREE.Group(); add(g, cyl(1, 1, 0.012, mat(rand), 0, 0.004, 0, 26)); add(g, cyl(0.86, 0.86, 0.02, mat(kleur), 0, 0.006, 0, 26)); nummerDeel(g, 1); g.visible = false; return g; }

const HRUST = { x: 0, y: 0, z: 0, val: 0, rol: 0, zicht: 1, p: POSES.staan };
const BROK = { moerwortel: MODDER.concat(["#5f8a34"]), wadworm: ["#c8f0e0", "#6ac8b8", "#e2cfa8"], nidhogg: ["#fff0a0", "#ff9a2a", "#b5432c"], magusanus: BLIKSEM };

export class Baastoneel {
  constructor(id, look, bg = null) {
    this.id = id; this.aanvallen = BAASAANVALLEN[id].aanvallen; this.bg = bg; this.wereld = new THREE.Group(); const B = (this.B = BAZEN[id]());
    this.bpunt = new THREE.Group(); this.bpunt.add(B.root); this.bpunt.rotation.y = -70 * D; this.bpunt.position.set(B.x, 0, -0.25); this.wereld.add(this.bpunt, ...(B.los ?? [])); B.kleed?.(false);
    this.hpunt = new THREE.Group(); this.wereld.add(this.hpunt); this.lucht = new Deeltjes(); this.wereld.add(this.lucht.mesh);
    // losse dingen voor de aanvallen
    this.wortels = Array.from({ length: 9 }, (_, i) => { const w = wortel(0.075 + (i % 3) * 0.012), a = (i / 9) * 6.28; w.position.set(HX + Math.cos(a) * 0.5, 0, HZ + Math.sin(a) * 0.38); w.rotation.y = -a - 1.57; this.wereld.add(w); return w; });
    this.golf = id === "wadworm" ? golf("#3f7f98", "#6ab4be", "#f0fcff") : golf(MODDER[1], MODDER[0], "#8a6e4a"); this.plas = id === "wadworm" ? plas("#7fb0b4", "#5c93a0") : plas("#1d1a15", "#3a2e22"); this.vlaknots = reuzenknots(); this.vlaknots.scale.setScalar(2.1); this.vlaknots.visible = false;
    this.ringen = [0, 1, 2].map((i) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.36 - i * 0.02, 0.12, 9, 20), mat(i % 2 ? "#3f6f86" : "#2a4a62")); r.rotation.x = 1.57; nummerDeel(r, 5 + i); r.visible = false; this.wereld.add(r); return r; });
    this.wereld.add(this.golf, this.plas, this.vlaknots); this.flitsen(B.root, () => this.bflits); this.kleed(look); this.t = 0; this.nieuw();
  }
  // wit oplichten bij een treffer: per figuur, terwijl ze samen in één beeld staan
  flitsen(root, hoeveel) { root.traverse((o) => { if (!o.isMesh || !o.material.uniforms?.kleur) return; const zet = o.onBeforeRender, wit = new V(); o.onBeforeRender = (...a) => { zet(...a); const u = a[4].uniforms, f = hoeveel(); o.oud = u.kleur.value; if (f > 0) u.kleur.value = wit.copy(o.oud).lerp(new V(1.6, 1.6, 1.6), f); }; o.onAfterRender = (...a) => { a[4].uniforms.kleur.value = o.oud; }; }); }
  // de speler: een look zoals lookSpeler() die geeft, met wapen en schild
  kleed(look) {
    this.hpunt.clear(); const wapen = look.wapen?.id ?? "geen";
    this.h = { rig: buildFigure(look), x: 320 + HX * PX_PER_M, yaw: 62, pose: kopie(POSES.staan), look, wapen, cat: WAPENS[wapen].cat, schild: (look.schild?.id ?? "geen") !== "geen" };
    this.hbin = new THREE.Group(); this.hbin.add(this.h.rig.root); this.hpunt.add(this.hbin); this.hpunt.rotation.y = 62 * D; this.flitsen(this.h.rig.root, () => this.hflits);
  }
  nieuw() {
    this.bezig = null; this.bflits = this.hflits = this.schok = this.licht = this.donker = this.klap = 0; this.vast = null; this.hs = kopie(HRUST); this.slag?.weg(); this.slag = null; this.hx = 0; this.lucht.lijst = []; this.roep = [];
    for (const o of [...this.wortels, ...this.ringen, this.golf, this.plas, this.vlaknots]) o.visible = false; if (this.B.knots) this.B.knots.visible = true; this.B.kleed?.(false);
  }

  // ---------------------------------------------------------------- hulpjes voor de effecten
  plek(o, x = 0, y = 0, z = 0) { return o.localToWorld(new V(x, y, z)); }
  get held() { return new V(HX + this.hs.x, this.hs.y, HZ + this.hs.z); }
  spat(p, kleuren, n = 24, kracht = 2.4, maat = 5, zwaar = 7) { for (let i = 0; i < n; i++) { const a = tussen(0, 6.28), k = tussen(0.3, 1) * kracht; this.lucht.bij(p, new V(Math.cos(a) * k * 0.7, tussen(0.2, 1) * k, Math.sin(a) * k * 0.4), tussen(0.4, 0.9), tussen(2, maat), [kleuren[Math.floor(Math.random() * kleuren.length)]], zwaar); } }
  wolk(p, kleuren, n = 8, breed = 0.3, omhoog = 0.5, leven = 0.8, maat = 7) { for (let i = 0; i < n; i++) this.lucht.bij(new V(p.x + tussen(-breed, breed), p.y + tussen(0, 0.15), p.z + tussen(-breed, breed) * 0.6), new V(tussen(-0.4, 0.4), tussen(0.2, 1) * omhoog, 0), tussen(0.5, 1) * leven, tussen(4, maat), kleuren, 0, true); }
  straal(p, doel, kleuren, n = 14, snel = 5, waaier = 0.14, maat = 9, leven = null) { const v = new V().subVectors(doel, p), l = v.length(); v.normalize(); for (let i = 0; i < n; i++) { const s = snel * tussen(0.75, 1.1); this.lucht.bij(new V().copy(p).addScaledVector(v, tussen(0, 0.15)), new V(v.x * s + tussen(-waaier, waaier) * s, v.y * s + tussen(-waaier, waaier) * s, v.z * s), leven ?? (l / s) * tussen(0.85, 1.1), tussen(maat * 0.5, maat), kleuren, 0); } }
  bliksem(a, b, dik = 4, ruw = 0.16) { let q = a.clone(); const n = Math.max(4, Math.round(a.distanceTo(b) / 0.2)); for (let i = 1; i <= n; i++) { const p = a.clone().lerp(b, i / n); if (i < n) p.add(new V(tussen(-ruw, ruw), tussen(-ruw, ruw), 0)); const m = Math.ceil(p.distanceTo(q) / 0.035); for (let j = 0; j < m; j++) this.lucht.bij(q.clone().lerp(p, j / m), new V(), 0.05, dik, [BLIKSEM[Math.random() < 0.6 ? 0 : 1]]); if (Math.random() < 0.18) { const z = p.clone().add(new V(tussen(-0.35, 0.35), tussen(-0.4, 0), 0)); for (let j = 0; j < 9; j++) this.lucht.bij(p.clone().lerp(z, j / 9), new V(), 0.05, 2, [BLIKSEM[2]]); } q = p; } }
  raak(kracht = 1, kleuren = ["#fff0c0", "#ffb84a"]) { this.hflits = 1; this.schok = Math.max(this.schok, kracht); this.spat(this.plek(this.h.rig.torso, 0, 0.2, 0), kleuren, 14 * kracht, 2.2); }
  zeg(tekst, wie = "held") { this.roep.push({ tekst, wie, t: 0 }); }

  // ---------------------------------------------------------------- de baas valt aan
  // Speelt aanval id; geeft hoeveel seconden hij duurt. Klaar als bezig weer null is.
  begin(id) { this.nieuw(); const A = this.aanvallen.find((a) => a.id === id); this.bezig = { A, soort: "baas", t: 0, gedaan: 0, b: spoor(A.b, this.B.rust, A.duur), h: spoor(A.h, HRUST, A.duur) }; A.start?.(this); this.zeg(A.naam.toUpperCase(), "baas"); return A.duur; }
  // ---------------------------------------------------------------- de speler valt aan
  // zelfde velden als aanvalVan (spel/aanvallen.js); keren: zoveel klappen achter elkaar (flitsende klingen: 2)
  val({ soort = "normaal", vaardigheid = null, zone = "romp", keren = 1 } = {}) {
    this.nieuw(); const h = this.h;
    const bereik = h.cat === "speer" ? 1.75 : h.cat === "vuist" ? 0.72 : 1.15, front = this.B.x - this.B.voor, naar = front - bereik - HX, loop = 0.55 + naar * 0.12;
    this.bezig = { soort: "held", slag: { soort, vaardigheid, zone }, keren, keer: 0, naar, loop, front, fase: "heen", ft: 0 }; 
  }
  heldStap(dt) {
    const b = this.bezig, h = this.h; b.ft += dt;
    if (b.fase === "heen" || b.fase === "terug") {
      const t = klem(b.ft / b.loop), u = b.fase === "heen" ? glad(t) : 1 - glad(t); this.hx = b.naar * u; h.pose = walkPose(POSES.staan, t * 6.28 * Math.max(1, Math.round(b.naar * 0.9))); h.x = 320 + (HX + this.hx) * PX_PER_M; h.dy = Math.abs(Math.sin(t * 6.28)) * 0.03;
      if (t >= 1) { h.dy = 0; h.pose = kopie(POSES.staan); if (b.fase === "terug") return this.nieuw(); b.fase = "slag"; b.ft = 0; this.slaBegin(); }
    } else if (b.fase === "slag") {
      const a = b.a; this.slag.zet(Math.min(b.ft, a.duur)); if (!b.geraakt && b.ft >= a.raak) { b.geraakt = true; this.baasRaak(a, b); }
      if (b.ft >= a.duur) { this.slag.weg(); this.slag = null; if (++b.keer < b.keren) { b.ft = 0; this.slaBegin(); } else { b.fase = "bij"; b.van = kopie(h.pose); b.vx = h.x; b.ft = 0; } }
    } else { const t = klem(b.ft / 0.28); h.pose = meng(b.van, POSES.staan, glad(t)); h.x = b.vx + (320 + (HX + b.naar) * PX_PER_M - b.vx) * glad(t); if (t >= 1) { b.fase = "terug"; b.ft = 0; } }
  }
  slaBegin() { const b = this.bezig, h = this.h; b.geraakt = false; b.a = aanvalVan({ cat: h.cat, wapen: h.wapen, ...b.slag, keer: b.keer, schild: h.schild }); this.zetHeld(); this.slag = maakSlag(h, b.a, 1, 320 + b.front * PX_PER_M); }
  baasRaak(a, b) {
    const k = b.slag.soort === "snel" ? 0.55 : b.slag.soort === "normaal" ? 0.8 : 1.15, p = new V(b.front + 0.05, this.B.hoog, 0.5); this.klap = k; this.bflits = 0.8; this.schok = Math.max(this.schok, k * 0.9);
    this.spat(p, BROK[this.id], 26 * k, 3, 7); this.spat(p, ["#ffffff", "#fff0c0"], 8, 2, 4, 2);
    if (this.id === "moerwortel" && this.h.cat === "bijl") { this.spat(p, ["#8a5a30", "#5d4027", "#c08a4a"], 34, 3.6, 9); this.klap = k * 1.5; this.zeg("HAKT DOOR WORTELS", "baas"); }
    if (this.id === "nidhogg" && a.soort === "slag" && this.h.cat === "zwaard") { this.klap = k * 0.45; this.zeg("GLIJDT AF", "baas"); } if (this.id === "nidhogg" && a.soort === "steek") this.zeg("TUSSEN DE SCHUBBEN", "baas");
    if (this.id === "magusanus") for (let i = 0; i < 3; i++) this.bliksem(p, p.clone().add(new V(tussen(-0.3, 0.5), tussen(-0.7, 0.7), 0)), 2, 0.1);
  }

  // ---------------------------------------------------------------- elke stap
  stap(dt) {
    this.t += dt; const b = this.bezig, B = this.B; let p = kopie(B.rust); this.hs = kopie(HRUST);
    if (b?.soort === "baas") {
      b.t += dt; p = b.b(b.t); this.hs = b.h(b.t); b.A.elke?.(this, b.t, dt, p); const los = b.A.los ?? []; this.hs.x = Math.max(this.hs.x, -1.15 + 0.5 * klem(this.hs.val)); this.nu = p; while (b.gedaan < los.length && b.t >= los[b.gedaan][0]) { this.zetBaas(p); this.zetHeld(); los[b.gedaan++][1](this, p); }
      if (b.t >= b.A.duur) this.nieuw();
    } else if (b) this.heldStap(dt);
    if (this.klap > 0) { this.klap = Math.max(0, this.klap - dt * 2.4); const k = Math.min(1, this.klap) ** 0.7; p = meng(p, { ...p, ...B.raak }, k); p.x += k * 0.16; }
    B.adem(p, this.t); this.zetBaas(p); this.zetHeld(); this.lucht.stap(dt);
    for (const k of ["bflits", "hflits"]) this[k] = Math.max(0, this[k] - dt * 6); this.schok = Math.max(0, this.schok - dt * 2.6); this.licht = Math.max(0, this.licht - dt * 5); for (const r of this.roep) r.t += dt; this.roep = this.roep.filter((r) => r.t < 1.5);
  }
  zetBaas(p) { this.bpunt.position.x = this.B.x + p.x; this.bpunt.position.z = -0.25 + (p.z ?? 0); this.B.zet(p, this.t); this.bpunt.updateMatrixWorld(true); for (const l of this.B.los ?? []) l.updateMatrixWorld(true); }
  zetHeld() {
    const h = this.h, s = this.hs, speelt = this.bezig?.soort === "held"; if (!speelt) { h.pose = kopie(s.p); const a = Math.sin(this.t * 2.4); h.pose.lean += a * 1.3; h.pose.R[2] += a * 3; h.pose.L[2] -= a * 2; h.x = 320 + (HX + s.x) * PX_PER_M; h.dy = 0; }
    applyPose(h.rig, h.pose, h.dy ?? 0); this.hpunt.position.set(naarX(h.x), s.y, HZ + s.z); this.hbin.rotation.set(-s.val * 1.45, 0, 0); this.hbin.position.y = s.val * 0.12; this.hpunt.rotation.z = s.rol * D; this.hpunt.visible = s.zicht > 0.5; this.hpunt.updateMatrixWorld(true);
  }
  teken(uit) {
    this.lucht.zet(); this.fig ??= document.createElement("canvas"); tekenaar().draw(this.wereld, this.fig, 0);
    if (uit.width !== 640) { uit.width = 640; uit.height = 360; } const x = uit.getContext("2d"); x.imageSmoothingEnabled = false; const sx = Math.round(tussen(-7, 7) * this.schok), sy = Math.round(tussen(-5, 5) * this.schok);
    this.bg ??= decor(this.id); x.drawImage(this.bg, sx - 8, sy - 5, 656, 370); if (this.donker > 0) { x.fillStyle = `rgba(8,8,26,${this.donker})`; x.fillRect(0, 0, 640, 360); }
    x.fillStyle = "rgba(10,8,14,.38)"; const schaduw = (px, py, b) => { b *= klem(1 - py * 0.22, 0.25, 1); for (let i = -5; i <= 5; i++) { const w = Math.sqrt(1 - (i / 5.5) ** 2) * b; x.fillRect(Math.round(px - w + sx), 318 + i + sy, Math.round(w * 2), 1); } };
    if (this.hs.zicht > 0.5) schaduw(this.h.x, this.hs.y, 34 + this.hs.val * 26); const by = this.B.root.position.y; if (by > -1.5) schaduw(320 + this.bpunt.position.x * PX_PER_M + (this.id === "nidhogg" ? 20 : 0), Math.max(0, by), this.B.breed * 45);
    x.drawImage(this.fig, sx, sy); if (this.licht > 0) { x.fillStyle = `rgba(236,244,255,${Math.min(0.75, this.licht)})`; x.fillRect(0, 0, 640, 360); }
  }
  weg() { this.slag?.weg(); this.wereld.traverse((o) => o.geometry?.dispose()); }
}
