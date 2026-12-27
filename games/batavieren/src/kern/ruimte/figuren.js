// De figuren van de 3D-ruimte: alle strijders en losse dingen (pijlen, struiken, vuur) samen in één scène, zodat ze
// echt voor en achter elkaar staan. Dezelfde pixelstijl als een los figuur (spel/pixel.js), op een doorzichtig doek
// dat over het decor ligt.
//
// Volgorde: wat plat op de grond ligt, de schaduwen, iedereen die je helemaal ziet, en dan wie doorzichtig is.
import * as THREE from "three";
import { nabewerking, FLITS, DONKER, ONDER, PX_PER_M, RANDLICHT, zetLicht } from "../../spel/pixel.js";
import { DICHTBIJ, VER, GRAAD, HOOG } from "./lens.js";
import { maakSlagschaduw, lichtVan } from "./zon.js";

const METERS = `${(DICHTBIJ * VER).toFixed(2)} / (${VER.toFixed(1)} - ${(VER - DICHTBIJ).toFixed(1)} * d)`;
let T = null;                                             // één tekenaar voor alle gevechten

function tekenaar() {
  const canvas = document.createElement("canvas"); canvas.className = "figuren";
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setClearColor(0, 0); R.autoClear = false;
  const doel = new THREE.WebGLRenderTarget(2, 2, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(2, 2, THREE.UnsignedIntType) });
  const na = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, fragmentShader: nabewerking(METERS, "discard"), vertexShader: "void main(){ gl_Position = vec4(position.xy, 0., 1.); }",
    uniforms: { beeld: { value: doel.texture }, diepte: { value: doel.depthTexture }, maat: { value: new THREE.Vector2(2, 2) }, flits: { value: 0 }, zicht: { value: 1 }, ...RANDLICHT } });
  const vlak = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), na), tweede = new THREE.Scene(); vlak.frustumCulled = false; tweede.add(vlak);
  const rond = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), ringvorm = new THREE.RingGeometry(0.93, 1, 40).rotateX(-Math.PI / 2);
  const plat = (kleur, opacity) => new THREE.MeshBasicMaterial({ color: kleur, transparent: true, opacity, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  return { canvas, R, doel, slag: maakSlagschaduw(doel, na.uniforms.maat), na, tweede, cam: new THREE.PerspectiveCamera(), donker: plat("#000", 0.4), rond, ring: new THREE.Mesh(ringvorm, plat("#ffd84a", 1)) };
}

export function maakFiguren() {
  T ??= tekenaar();
  const { canvas, R, doel, slag, na, tweede, cam, rond, donker, ring } = T;
  // grond: plat op de vloer (modder, water); los: al het andere dat geen strijder is
  const grond = new THREE.Scene(), los = new THREE.Scene(), schaduwen = new THREE.Scene(), een = new THREE.Scene(), houder = new THREE.Group(), rondjes = [];
  een.add(houder); schaduwen.add(ring);
  const maat = (b, h) => { if (canvas.width === b && canvas.height === h) return; R.setSize(b, h, false); doel.setSize(b, h); na.uniforms.maat.value.set(b, h); };
  const schoon = () => { R.setRenderTarget(doel); R.clear(); };
  const naarBeeld = (zicht) => { na.uniforms.zicht.value = zicht; R.setRenderTarget(null); R.render(tweede, cam); };
  // een strijder: zijn model staat alleen tijdens het tekenen in de scène, op zijn plek
  function figuur(f, p) {
    const root = f.rig.root; root.rotation.y = p.yaw * GRAAD; houder.position.set(p.x, p.y, p.z); houder.add(root);
    FLITS.value = f.flits ?? 0; DONKER.value = (f.helder ?? 1) * p.licht;
    if (p.y < -0.03) ONDER.value = 0;                     // hij komt uit de grond
    R.setRenderTarget(doel); R.render(een, cam); houder.remove(root); ONDER.value = -1e3; FLITS.value = 0; DONKER.value = 1;
  }
  return {
    canvas, grond, los,
    // lijst: [{ f, x, y, z, yaw, zicht, diep, licht, leeg }] (leeg: alleen zijn schaduw); doelwit: { x, z, r, zicht } of null; fijn: pixels per podiumpixel;
    // zon: het licht van de plaat (data/rondom.js: ZON), straal: zo ver ligt er vloer. Zonder zon: rondjes als schaduw
    teken(L, lijst, { doelwit = null, licht = 1, fijn = 1, zon = null, straal = 99 } = {}) {
      maat(Math.round(L.breed * fijn), Math.round(HOOG * fijn)); L.zet(cam);
      R.setRenderTarget(null); R.clear(); DONKER.value = licht;
      if (grond.children.length) { schoon(); R.render(grond, cam); naarBeeld(1); }
      while (rondjes.length < lijst.length) { const m = new THREE.Mesh(rond, donker); rondjes.push(m); schaduwen.add(m); }
      rondjes.forEach((m, i) => {
        const p = lijst[i]; if (!(m.visible = !!p)) return;
        const r = (p.f.rig.schaduw ?? 70) / 2 / PX_PER_M, a = p.yaw * GRAAD, lig = p.f.val * 0.5;     // wie ligt, heeft een lange schaduw
        m.position.set(p.x - Math.sin(a) * lig * 1.6, p.y, p.z - Math.cos(a) * lig * 1.6); m.rotation.y = a; m.scale.set(r, 1, r * (0.75 + p.f.val * 1.3)); if (zon && !p.leeg) m.scale.multiplyScalar(0.62);   // alleen nog waar hij de grond raakt
      });
      ring.visible = !!doelwit; if (doelwit) { ring.position.set(doelwit.x, 0.01, doelwit.z); ring.scale.set(doelwit.r, 1, doelwit.r); ring.material.opacity = doelwit.zicht; }
      const over = zon && lijst.filter((p) => !p.leeg && p.zicht > 0.02);
      if (over?.length) {
        schoon(); slag.zon(zon, straal, licht); een.overrideMaterial = slag.stof;
        for (const p of over) { const root = p.f.rig.root; root.rotation.y = p.yaw * GRAAD; houder.position.set(p.x, p.y, p.z); houder.add(root); R.render(een, cam); houder.remove(root); }
        een.overrideMaterial = null; R.setRenderTarget(null); R.render(slag.scene, cam);
      }
      R.setRenderTarget(null); R.render(schaduwen, cam);
      if (zon) zetLicht(lichtVan(zon, L, licht));
      const zelf = lijst.filter((p) => !p.leeg), vol = zelf.filter((p) => p.zicht > 0.97), half = zelf.filter((p) => p.zicht <= 0.97 && p.zicht > 0.02).sort((a, b) => b.diep - a.diep);
      schoon(); DONKER.value = licht; if (los.children.length) { ONDER.value = 0; R.render(los, cam); ONDER.value = -1e3; }   // een pijl steekt in de grond
      for (const p of vol) figuur(p.f, p);
      naarBeeld(1);
      for (const p of half) { schoon(); figuur(p.f, p); naarBeeld(p.zicht); }
      DONKER.value = 1; zetLicht();
    },
  };
}
