// Wat los hangt, komt later: een mantel, lang haar, een baard en een rok slepen achter iemand aan en zwaaien na als hij
// stilstaat (secondary motion). Eén gewicht aan een veer per figuur; de losse delen lezen hoe ver dat achterloopt.
//   Z = { voor, zij, op }   in meters, gezien vanuit de figuur: het gewicht is zoveel naar voren, opzij of omhoog
// Alleen beeld. kern/podium.js (poseer) rekent, houding.js (applyPose) buigt.
const STIJF = 85, DEMP = 6.5, VERST = 0.42, SPRONG = 0.7;
const { sin, max, min, abs } = Math, klem = (v, a, b) => max(a, min(b, v)), D = Math.PI / 180;

export const maakZwaai = () => ({ voor: 0, zij: 0, op: 0, wind: Math.random() * 20, t: 0, vast: null, plek: [0, 0, 0], snel: [0, 0, 0] });

// Waar zijn schouders zijn, vanuit de figuur gezien: x (meters langs de baan), yaw, zijn houding en hoe hoog hij springt.
function schouders(rig, p, x, yaw, dy) {
  const T = rig.M.torsoH, lean = p.lean * D;
  return [x * Math.sign(sin(yaw * D) || 1) * abs(sin(yaw * D)) + sin(lean) * T * 1.3, sin((p.draai ?? 0) * D) * 0.3, dy + (p.hop ?? 0)];
}

export function stapZwaai(Z, rig, p, { x, yaw, dy, val, dt }) {
  const A = schouders(rig, p, x, yaw, dy); Z.t += dt;
  // de eerste keer, of hij staat ineens ergens anders: dan hangt alles meteen stil
  if (!Z.vast || abs(A[0] - Z.vast[0]) > SPRONG) { Z.vast = A; Z.plek = [...A]; Z.snel = [0, 0, 0]; }
  Z.vast = A; const h = min(dt, 0.05) / 4;
  for (let s = 0; s < 4; s++) for (let i = 0; i < 3; i++) { Z.snel[i] += ((A[i] - Z.plek[i]) * STIJF - Z.snel[i] * DEMP) * h; Z.plek[i] += Z.snel[i] * h; }
  const los = 1 - klem(val * 3, 0, 1), W = Z.wind + Z.t;      // wie ligt, zwaait niet
  Z.voor = klem(Z.plek[0] - A[0] - 0.022 - 0.018 * sin(W * 1.7) - 0.01 * sin(W * 3.1), -VERST, VERST) * los;
  Z.zij = klem(Z.plek[1] - A[1] + 0.016 * sin(W * 1.3), -0.25, 0.25) * los;
  Z.op = klem(Z.plek[2] - A[2], -0.1, 0.3) * los;
}

// Een doek (mantel, vel): onderaan het verst, met een golf die naar beneden loopt. len: hoe lang hij is.
export function golfDoek({ o, len }, Z) {
  const a = o.geometry.attributes.position, b = (o.userData.basis ??= a.array.slice()), naar = min(0.03, Z.voor * 1.5 - max(0, Z.op) * 0.8), kracht = min(1, abs(naar) * 5);
  for (let i = 0; i < a.count; i++) {
    const x = b[i * 3], y = b[i * 3 + 1], z = b[i * 3 + 2], t = min(1, -y / len), w = t ** 1.7, golf = sin(t * 5 - Z.t * 7 + x * 6) * 0.05 * t * kracht;
    const achter = z < 0 ? 1 : 0.35;                        // voor zijn schouders langs valt hij recht naar beneden
    a.setXYZ(i, x + Z.zij * w * 1.2, y + (abs(naar) * 0.35 + max(0, Z.op) * 0.5) * w, z + (naar * w + golf) * achter);
  }
  a.needsUpdate = true; o.geometry.computeVertexNormals();
}

// Na het zetten van de houding: haar en baard draaien om waar ze vastzitten. Het lichaam zit in de weg, dus haar gaat
// alleen naar achteren en een baard alleen naar voren.
export function hangLos(rig, Z) {
  if (rig.losHaar) { rig.losHaar.rotation.x += klem(-Z.voor * 2.2 + max(0, Z.op) * 2, -0.04, 0.75); rig.losHaar.rotation.z = klem(Z.zij * 2, -0.35, 0.35); }
  if (rig.losBaard) rig.losBaard.rotation.set(klem(-Z.voor * 2.4 - max(0, Z.op) * 2, -0.7, 0.03), 0, klem(Z.zij * 2.6, -0.45, 0.45));
  for (const d of rig.doeken) golfDoek(d, Z);
}
// Hoe ver een rok op diepte d (meters onder de heup) meewaait, van voren (z ≥ 0) of van achteren. Van voren zitten de dijen erachter.
export const rokWind = (Z, d, z) => { const w = Z.voor * d * d * 3.4; return z >= 0 ? max(w, w * 0.25) : min(w, w * 0.25); };
