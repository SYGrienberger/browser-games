// De figuren van de 3D-ruimte: alle strijders en losse dingen (pijlen, struiken, vuur) samen in één scène, zodat ze
// echt voor en achter elkaar staan. Dezelfde pixelstijl als een los figuur (spel/pixel.js), op een doorzichtig doek
// dat over het decor ligt.
//
// Volgorde: wat plat op de grond ligt, de schaduwen, iedereen die je helemaal ziet, en dan wie doorzichtig is.
import * as THREE from "three";
import { nabewerking, FLITS, DONKER, ONDER, PX_PER_M, RANDLICHT, zetLicht, zetTijd } from "../../spel/pixel.js";
import { DICHTBIJ, VER, GRAAD, HOOG } from "./lens.js";
import { maakSlagschaduw, maakGloed, lichtNu, lichtVan, schaduwenVan } from "./zon.js";
import { vaart, drukte } from "./vaart.js";
import { maakPlassen } from "./plas.js";
import { maakBloom } from "./bloom.js";
import { maakVakken } from "./vakken.js";

const METERS = `${(DICHTBIJ * VER).toFixed(2)} / (${VER.toFixed(1)} - ${(VER - DICHTBIJ).toFixed(1)} * d)`;
const SLAG = 1;                                           // op deze laag staat wat in een los ding een slagschaduw werpt
let T = null;                                             // één tekenaar voor alle gevechten

// Een los ding (struik, kar, palissade) werpt voortaan ook een schaduw. Wat zelf licht geeft (vlammen) niet.
export function metSchaduw(g) { g.userData.slag = true; g.traverse((o) => { if (o.material?.uniforms?.lampn) o.layers.enable(SLAG); }); return g; }

function tekenaar() {
  const canvas = document.createElement("canvas"); canvas.className = "figuren";
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setClearColor(0, 0); R.autoClear = false;
  const doel = new THREE.WebGLRenderTarget(2, 2, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(2, 2, THREE.UnsignedIntType) });
  const na = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, fragmentShader: nabewerking(METERS, "discard"), vertexShader: "void main(){ gl_Position = vec4(position.xy, 0., 1.); }",
    uniforms: { beeld: { value: doel.texture }, diepte: { value: doel.depthTexture }, maat: { value: new THREE.Vector2(2, 2) }, flits: { value: 0 }, zicht: { value: 1 }, ...RANDLICHT } });
  const vlak = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), na), tweede = new THREE.Scene(); vlak.frustumCulled = false; tweede.add(vlak);
  const rond = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), ringvorm = new THREE.RingGeometry(0.93, 1, 40).rotateX(-Math.PI / 2);
  const plat = (kleur, opacity) => new THREE.MeshBasicMaterial({ color: kleur, transparent: true, opacity, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  return { canvas, R, doel, slag: maakSlagschaduw(doel, na.uniforms.maat), gloed: maakGloed(), bloom: maakBloom(doel, na.uniforms.maat), plassen: maakPlassen(doel, na.uniforms.maat), na, tweede, cam: new THREE.PerspectiveCamera(), donker: plat("#000", 0.4), rond, ring: new THREE.Mesh(ringvorm, plat("#ffd84a", 1)) };
}

export function maakFiguren() {
  T ??= tekenaar();
  const { canvas, R, doel, slag, gloed, bloom, plassen, na, tweede, cam, rond, donker, ring } = T;
  // grond: plat op de vloer (modder, water); los: al het andere dat geen strijder is
  const grond = new THREE.Scene(), los = new THREE.Scene(), schaduwen = new THREE.Scene(), een = new THREE.Scene(), houder = new THREE.Group(), rondjes = [], vak = maakVakken(cam);
  een.add(houder); schaduwen.add(ring);
  const maat = (b, h) => { if (canvas.width === b && canvas.height === h) return; R.setSize(b, h, false); doel.setSize(b, h); na.uniforms.maat.value.set(b, h); };
  const schoon = () => { R.setRenderTarget(doel); R.clear(); vak.leeg(canvas.width, canvas.height); };   // en dan met vak.erbij() zeggen waar er weer iets staat
  const naarBeeld = (zicht) => { na.uniforms.zicht.value = zicht; R.setRenderTarget(null); vak.teken(R, tweede); };
  // squash & stretch (schermen/gevecht/veer.js): wat hij in de hoogte verliest, wordt hij breder
  const rek = (f) => { const k = f.rek ?? 1, b = 1 / Math.sqrt(k); houder.scale.set(b, k, b); };
  const straal_ = (k, kleur) => { bloom.zet(k, kleur); R.setRenderTarget(null); vak.teken(R, bloom.scene); };
  // episch en legendarisch spul gloeit om zich heen: alleen dat spul, als silhouet
  function glans(f, p) {
    const root = f.rig.root; root.rotation.y = p.yaw * GRAAD; houder.position.set(p.x, p.y, p.z); rek(f); houder.add(root); bloom.zet(1, f.rig.glans);
    schoon(); een.overrideMaterial = bloom.silhouet; cam.layers.set(bloom.laag); R.render(een, cam); cam.layers.set(0); een.overrideMaterial = null; vak.erbij(root); houder.remove(root); straal_(0.4 + 0.1 * Math.sin(performance.now() / 420));
  }
  // de spiegeling in de plassen: iedereen ondersteboven onder de grond, en dan alleen waar water ligt
  function spiegel(lijst) {
    schoon();
    for (const p of lijst) if (!p.leeg && p.zicht > 0.5 && p.y >= -0.03) { const root = p.f.rig.root; root.rotation.y = p.yaw * GRAAD; houder.position.set(p.x, -p.y, p.z); rek(p.f); houder.scale.y *= -1; houder.add(root); DONKER.value = (p.f.helder ?? 1) * p.licht; R.render(een, cam); houder.remove(root); }
    DONKER.value = 1; R.setRenderTarget(null); R.render(plassen.scene, cam);
  }
  // een strijder: zijn model staat alleen tijdens het tekenen in de scène, op zijn plek
  function figuur(f, p) {
    const root = f.rig.root; root.rotation.y = p.yaw * GRAAD; houder.position.set(p.x, p.y, p.z); rek(f); houder.add(root);
    FLITS.value = f.flits ?? 0; DONKER.value = (f.helder ?? 1) * p.licht;
    if (p.y < -0.03) ONDER.value = 0;                     // hij komt uit de grond
    R.setRenderTarget(doel); R.render(een, cam); vak.erbij(root); houder.remove(root); ONDER.value = -1e3; FLITS.value = 0; DONKER.value = 1;
  }
  return {
    canvas, grond, los, vlek: schaduwen,                  // vlek: doorzichtig op de vloer, zonder omtrek (voetsporen)
    // lijst: [{ f, x, y, z, yaw, zicht, diep, licht, leeg }] (leeg: alleen zijn schaduw); doelwit: { x, z, r, zicht } of null; fijn: pixels per podiumpixel;
    // zon: het licht van de platen (zon.js: lichtRondom), straal: zo ver ligt er vloer. Zonder zon: rondjes als schaduw
    teken(L, lijst, { doelwit = null, licht = 1, fijn = 1, zon = null, straal = 99, mooi = false, nat = 0 } = {}) {
      maat(Math.round(L.breed * fijn), Math.round(HOOG * fijn)); L.zet(cam); zetTijd();
      R.setRenderTarget(null); R.clear(); DONKER.value = licht;
      const nu = performance.now(), N = zon && lichtNu(zon, L.hoek, nu), hoeveel = N ? vaart(nu) : 0;      // hoeveel slagschaduwen iemand krijgt
      if (N && gloed.zet(N, straal, licht)) R.render(gloed.scene, cam);
      if (nat && drukte() === 1) { if (N) zetLicht(lichtVan(N, L, licht, cam)); plassen.zet(nat, straal); spiegel(lijst); zetLicht(); DONKER.value = licht; }
      if (grond.children.length) { schoon(); R.render(grond, cam); vak.erbij(grond); naarBeeld(1); }
      const voeten = los.children.flatMap((o) => (o.visible && o.userData.voeten) || []);   // [{ x, z }]: het publiek krijgt altijd een rondje, dat is goedkoop
      while (rondjes.length < lijst.length + voeten.length) { const m = new THREE.Mesh(rond, donker); rondjes.push(m); schaduwen.add(m); }
      rondjes.forEach((m, i) => {
        const p = lijst[i], v = voeten[i - lijst.length]; if (!(m.visible = !!(p ?? v))) return;
        if (v) { m.position.set(v.x, 0, v.z); m.rotation.y = 0; m.scale.set(0.34, 1, 0.24); return; }
        const r = (p.f.rig.schaduw ?? 70) / 2 / PX_PER_M, a = p.yaw * GRAAD, lig = p.f.val * 0.5;     // wie ligt, heeft een lange schaduw
        m.position.set(p.x - Math.sin(a) * lig * 1.6, p.y, p.z - Math.cos(a) * lig * 1.6); m.rotation.y = a; m.scale.set(r, 1, r * (0.75 + p.f.val * 1.3)); if (hoeveel && !p.leeg) m.scale.multiplyScalar(0.62);   // alleen nog waar hij de grond raakt
      });
      ring.visible = !!doelwit; if (doelwit) { ring.position.set(doelwit.x, 0.01, doelwit.z); ring.scale.set(doelwit.r, 1, doelwit.r); ring.material.opacity = doelwit.zicht; }
      if (hoeveel) {
        const werp = (x, z) => { for (const s of schaduwenVan(N, x, z, hoeveel)) { slag.werp(s); R.render(een, cam); } };
        schoon(); slag.zet(N, straal, licht); een.overrideMaterial = slag.stof;
        for (const p of lijst) if (!p.leeg && p.zicht > 0.02) { const root = p.f.rig.root; root.rotation.y = p.yaw * GRAAD; houder.position.set(p.x, p.y, p.z); rek(p.f); houder.add(root); werp(p.x, p.z); houder.remove(root); }
        cam.layers.set(SLAG); for (const g of los.children.filter((o) => o.visible && o.userData.slag)) { een.add(g); werp(g.position.x, g.position.z); los.add(g); } cam.layers.set(0);
        een.overrideMaterial = null; R.setRenderTarget(null); R.render(slag.scene, cam);
      }
      R.setRenderTarget(null); R.render(schaduwen, cam);
      if (N) zetLicht(lichtVan(N, L, licht, cam));
      const zelf = lijst.filter((p) => !p.leeg), vol = zelf.filter((p) => p.zicht > 0.97), half = zelf.filter((p) => p.zicht <= 0.97 && p.zicht > 0.02).sort((a, b) => b.diep - a.diep);
      schoon(); DONKER.value = licht; if (los.children.length) { ONDER.value = 0; R.render(los, cam); ONDER.value = -1e3; for (const o of los.children) if (o.visible) vak.erbij(o); }   // een pijl steekt in de grond
      for (const p of vol) figuur(p.f, p);
      naarBeeld(1); if (mooi && drukte() === 1) { straal_(0.55); for (const p of zelf) if (p.f.rig.glans && p.zicht > 0.5 && p.y >= -0.03) glans(p.f, p); }
      for (const p of half) { schoon(); figuur(p.f, p); naarBeeld(p.zicht); }
      DONKER.value = 1; zetLicht();
    },
  };
}
