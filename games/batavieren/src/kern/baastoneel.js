// De grote aanvallen van een raidbaas (spel/baasaanvallen.js), in de 3D-wereld van het gevecht zelf: de baas, wie hij pakt
// en alle effecten staan in één groep (wereld), die op de plek van die twee in de arena wordt gezet. Iedereen die erbij
// is, blijft dus gewoon staan. Alles hierbinnen rekent in de maten van de aanvallen: de speler op (HX, HZ), de baas rechts.
//
//   const T = new Baastoneel("moerwortel", lookSpeler());  scene.add(T.wereld);
//   T.zetNeer(held, baas)       waar ze echt staan ({ x, z } in meters); lengte: zo ver hoort de baas van hem af te staan
//   T.begin("wortelgreep", { held, baas })   valt aan; held en baas: hoe ze er nu bij staan ({ yaw, pose }), daar begint en eindigt hij
//   elke frame: T.stap(seconden, korrel);    // T.roep: teksten in beeld, T.bezig: null als hij klaar is
//   T.weg();
// Het beeld, de camera en het geluid: schermen/gevecht/animaties/baas.js.
import { buildFigure, applyPose, POSES, BOUW } from "../spel/figuur.js";
import { BAASAANVALLEN, HX, HZ, BLIKSEM, MODDER, tussen, klem, glad } from "../spel/baasaanvallen.js";
import { BAZEN, wortel, reuzenknots } from "../spel/raidbazen.js";
import { SCHAAL } from "../spel/modellen/baas.js";
import { Deeltjes, golf, plas } from "./baaseffecten.js";
import { spoor, kopie } from "./baasbeweging.js";

const { THREE, mat, nummerDeel, D } = BOUW, V = THREE.Vector3, BZ = -0.25, KEER = 0.3;      // KEER: zo lang draait hij in en uit de aanval
const HRUST = { x: 0, y: 0, z: 0, val: 0, rol: 0, zicht: 1, p: POSES.staan }, YAW = { held: 62, baas: -70 };
const kort = (van, naar, t) => van + ((((naar - van) % 360) + 540) % 360 - 180) * t;

export class Baastoneel {
  constructor(id, look) {
    this.id = id; this.aanvallen = BAASAANVALLEN[id].aanvallen; this.schaal = SCHAAL[id]; this.wereld = new THREE.Group(); this.wereld.scale.setScalar(this.schaal); const B = (this.B = BAZEN[id]());
    this.bpunt = new THREE.Group(); this.bpunt.add(B.root); this.bpunt.position.set(B.x, 0, BZ); this.wereld.add(this.bpunt, ...(B.los ?? [])); B.kleed?.(false);
    this.hpunt = new THREE.Group(); this.wereld.add(this.hpunt); this.lucht = new Deeltjes(); this.wereld.add(this.lucht.mesh); this.draai = 0;
    // losse dingen voor de aanvallen
    this.wortels = Array.from({ length: 9 }, (_, i) => { const w = wortel(0.075 + (i % 3) * 0.012), a = (i / 9) * 6.28; w.position.set(HX + Math.cos(a) * 0.5, 0, HZ + Math.sin(a) * 0.38); w.rotation.y = -a - 1.57; this.wereld.add(w); return w; });
    this.golf = id === "wadworm" ? golf("#3f7f98", "#6ab4be", "#f0fcff") : golf(MODDER[1], MODDER[0], "#8a6e4a"); this.plas = id === "wadworm" ? plas("#7fb0b4", "#5c93a0") : plas("#1d1a15", "#3a2e22"); this.vlaknots = reuzenknots(); this.vlaknots.scale.setScalar(2.1); this.vlaknots.visible = false;
    this.ringen = [0, 1, 2].map((i) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.36 - i * 0.02, 0.12, 9, 20), mat(i % 2 ? "#3f6f86" : "#2a4a62")); r.rotation.x = 1.57; nummerDeel(r, 5 + i); r.visible = false; this.wereld.add(r); return r; });
    this.wereld.add(this.golf, this.plas, this.vlaknots); this.flitsen(B.root, () => this.bflits); this.kleed(look); this.t = 0; this.nieuw();
  }
  // wit oplichten bij een treffer: per figuur, terwijl ze samen in één beeld staan
  flitsen(root, hoeveel) { root.traverse((o) => { if (!o.isMesh || !o.material.uniforms?.kleur) return; const zet = o.onBeforeRender, wit = new V(); o.onBeforeRender = (...a) => { zet(...a); const u = a[4].uniforms, f = hoeveel(); o.oud = u.kleur.value; if (f > 0) u.kleur.value = wit.copy(o.oud).lerp(new V(1.6, 1.6, 1.6), f); }; o.onAfterRender = (...a) => { a[4].uniforms.kleur.value = o.oud; }; }); }
  // wie hij pakt: een look zoals lookSpeler() die geeft. De groep is op de schaal van de baas, hij houdt zijn eigen maat
  kleed(look) {
    this.hpunt.clear(); this.h = { rig: buildFigure(look) }; this.hbin = new THREE.Group(); this.hbin.scale.setScalar(1 / this.schaal);
    this.hbin.add(this.h.rig.root); this.hpunt.add(this.hbin); this.flitsen(this.h.rig.root, () => this.hflits);
  }
  get lengte() { return Math.hypot(this.B.x - HX, BZ - HZ) * this.schaal; }
  zetNeer(held, baas) {
    this.draai = Math.atan2(held.z - baas.z, baas.x - held.x) - Math.atan2(HZ - BZ, this.B.x - HX); const W = this.wereld; W.rotation.y = this.draai; W.position.set(0, 0, 0); W.updateMatrixWorld(true);
    const p = W.localToWorld(new V(HX, 0, HZ)); W.position.set(held.x - p.x, 0, held.z - p.z); W.updateMatrixWorld(true);
  }
  // waar iemand nu echt staat, in meters in de arena (voor zijn schaduw en de camera)
  waar(wie) { const h = wie === "held"; return (h ? this.hpunt : this.bpunt).getWorldPosition(new V()).setY((h ? this.hs.y : this.B.root.position.y) * this.schaal); }
  nieuw() {
    this.bezig = null; this.bflits = this.hflits = this.schok = this.licht = this.donker = 0; this.hs = kopie(HRUST); this.lucht.lijst = []; this.roep = [];
    for (const o of [...this.wortels, ...this.ringen, this.golf, this.plas, this.vlaknots]) o.visible = false; if (this.B.knots) this.B.knots.visible = true; this.B.kleed?.(false);
  }

  // ---------------------------------------------------------------- hulpjes voor de effecten
  plek(o, x = 0, y = 0, z = 0) { return this.wereld.worldToLocal(o.localToWorld(new V(x, y, z))); }
  get held() { return new V(HX + this.hs.x, this.hs.y, HZ + this.hs.z); }
  spat(p, kleuren, n = 24, kracht = 2.4, maat = 5, zwaar = 7) { for (let i = 0; i < n; i++) { const a = tussen(0, 6.28), k = tussen(0.3, 1) * kracht; this.lucht.bij(p, new V(Math.cos(a) * k * 0.7, tussen(0.2, 1) * k, Math.sin(a) * k * 0.4), tussen(0.4, 0.9), tussen(2, maat), [kleuren[Math.floor(Math.random() * kleuren.length)]], zwaar); } }
  wolk(p, kleuren, n = 8, breed = 0.3, omhoog = 0.5, leven = 0.8, maat = 7) { for (let i = 0; i < n; i++) this.lucht.bij(new V(p.x + tussen(-breed, breed), p.y + tussen(0, 0.15), p.z + tussen(-breed, breed) * 0.6), new V(tussen(-0.4, 0.4), tussen(0.2, 1) * omhoog, 0), tussen(0.5, 1) * leven, tussen(4, maat), kleuren, 0, true); }
  straal(p, doel, kleuren, n = 14, snel = 5, waaier = 0.14, maat = 9, leven = null) { const v = new V().subVectors(doel, p), l = v.length(); v.normalize(); for (let i = 0; i < n; i++) { const s = snel * tussen(0.75, 1.1); this.lucht.bij(new V().copy(p).addScaledVector(v, tussen(0, 0.15)), new V(v.x * s + tussen(-waaier, waaier) * s, v.y * s + tussen(-waaier, waaier) * s, v.z * s), leven ?? (l / s) * tussen(0.85, 1.1), tussen(maat * 0.5, maat), kleuren, 0); } }
  bliksem(a, b, dik = 4, ruw = 0.16) { let q = a.clone(); const n = Math.max(4, Math.round(a.distanceTo(b) / 0.2)); for (let i = 1; i <= n; i++) { const p = a.clone().lerp(b, i / n); if (i < n) p.add(new V(tussen(-ruw, ruw), tussen(-ruw, ruw), 0)); const m = Math.ceil(p.distanceTo(q) / 0.035); for (let j = 0; j < m; j++) this.lucht.bij(q.clone().lerp(p, j / m), new V(), 0.05, dik, [BLIKSEM[Math.random() < 0.6 ? 0 : 1]]); if (Math.random() < 0.18) { const z = p.clone().add(new V(tussen(-0.35, 0.35), tussen(-0.4, 0), 0)); for (let j = 0; j < 9; j++) this.lucht.bij(p.clone().lerp(z, j / 9), new V(), 0.05, 2, [BLIKSEM[2]]); } q = p; } }
  raak(kracht = 1, kleuren = ["#fff0c0", "#ffb84a"]) { this.hflits = 1; this.schok = Math.max(this.schok, kracht); this.spat(this.plek(this.h.rig.torso, 0, 0.2, 0), kleuren, 14 * kracht, 2.2); }
  zeg(tekst, wie = "held") { this.roep.push({ tekst, wie, t: 0 }); }

  // ---------------------------------------------------------------- de aanval
  // Speelt aanval id; geeft hoeveel seconden hij duurt. Klaar als bezig weer null is.
  begin(id, { held = {}, baas = {} } = {}) {
    this.nieuw(); const A = this.aanvallen.find((a) => a.id === id), rust = { ...HRUST, p: kopie(held.pose ?? POSES.staan) }, eigen = (y, wie) => (y == null ? YAW[wie] : y - this.draai / D);
    this.bezig = { A, t: 0, gedaan: 0, b: spoor(A.b, this.B.rust, A.duur), h: spoor(A.h, rust, A.duur), yaw: { held: eigen(held.yaw, "held"), baas: eigen(baas.yaw, "baas") } };
    A.start?.(this); this.zeg(A.naam.toUpperCase(), "baas"); this.stap(0); return A.duur;
  }
  // korrel: zo groot is een spetter van één pixel (de camera kan ver weg staan)
  stap(dt, korrel = 1) {
    this.t += dt; const b = this.bezig, B = this.B; let p = kopie(B.rust), keer = 1; this.hs = kopie(HRUST);
    if (b) {
      b.t += dt; p = b.b(b.t); this.hs = b.h(b.t); keer = glad(klem(Math.min(b.t, b.A.duur - b.t) / KEER)); b.A.elke?.(this, b.t, dt, p); const los = b.A.los ?? []; this.hs.x = Math.max(this.hs.x, -1.15 + 0.5 * klem(this.hs.val));
      while (b.gedaan < los.length && b.t >= los[b.gedaan][0]) { this.zet(p, keer); los[b.gedaan++][1](this, p); }
    }
    this.nu = p; B.adem(p, this.t); this.zet(p, keer); this.lucht.stap(dt); this.lucht.zet(korrel);
    for (const k of ["bflits", "hflits"]) this[k] = Math.max(0, this[k] - dt * 6); this.schok = Math.max(0, this.schok - dt * 2.6); this.licht = Math.max(0, this.licht - dt * 5); for (const r of this.roep) r.t += dt; this.roep = this.roep.filter((r) => r.t < 1.5);
    if (b && b.t >= b.A.duur) this.nieuw();
  }
  zet(p, keer) {
    const y = this.bezig?.yaw ?? YAW, h = this.h, s = this.hs; this.bpunt.rotation.y = kort(y.baas, YAW.baas, keer) * D; this.bpunt.position.x = this.B.x + p.x; this.bpunt.position.z = BZ + (p.z ?? 0); this.B.zet(p, this.t);
    const pose = kopie(s.p), a = Math.sin(this.t * 2.4) * keer; pose.lean += a * 1.3; pose.R[2] += a * 3; pose.L[2] -= a * 2; applyPose(h.rig, pose, 0); h.pose = pose;
    this.hpunt.position.set(HX + s.x, s.y, HZ + s.z); this.hpunt.rotation.set(0, kort(y.held, YAW.held, keer) * D, s.rol * D); this.hbin.rotation.x = -s.val * 1.45; this.hbin.position.y = s.val * 0.12; this.hpunt.visible = s.zicht > 0.5; this.wereld.updateMatrixWorld(true);
  }
  weg() { this.wereld.removeFromParent(); this.wereld.traverse((o) => o.geometry?.dispose()); }
}
