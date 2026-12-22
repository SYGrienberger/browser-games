// Kapsels en baarden. Elke regel: { naam, build(rig, M, opties), helm?(rig, M, opties), geschoren? }; opties.kleur is de haarkleur.
// helm: wat er onder een helm uit komt (bij alle andere kapsels alleen het haar in de nek).
// Haar dat tot op de rug hangt, gaat met over(rig) en hang() over pantser en mantel heen.
import * as THREE from "three";
import { mat } from "../pixel.js";
import { shade, C, mesh, box, cyl, ball, cone, add } from "./bouw.js";
import { hairMat, surf, hairline, hairShell, fringe, sideburns, spike, seg, braid, los, over, voor, hang, curtain, geschoren, baan, zijlokken, manen, lokken } from "./haarbouw.js";

export const haar = {
  label: "Kapsel", kleur: "#8a5a30",
  items: {
    kaal: { naam: "Kaal", build(rig) { const g = hairShell(rig.head, mat(shade(rig.P.skin, 0.9)), { r: 0.1215, line: 0.35 }); g.scale.set(1, 1, 1); } },
    kort: { naam: "Kort", build(rig, M, o) { const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.13 }); fringe(rig.head, m, 7, 0.035); sideburns(rig.head, m); } },
    stekels: { naam: "Stekels", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.128 }); sideburns(rig.head, m);
      for (let i = 0; i < 22; i++) { const az = i * 2.4, el = 0.6 + ((i * 7) % 11) / 11 * 0.95; if (Math.cos(az) > 0.4 && el < 0.8) continue; spike(rig.head, mat(i % 3 ? o.kleur : shade(o.kleur, 0.8)), az, el, 0.125, 0.06 + (i % 3) * 0.015, 0.024); }
    } },
    krullen: { naam: "Krullen", build(rig, M, o) {
      const m = hairMat(o.kleur), d = mat(shade(o.kleur, 0.82)); hairShell(rig.head, m, { r: 0.132, line: 0.05 });
      let i = 0; for (let el = -0.4; el < 1.5; el += 0.26) for (let az = -Math.PI; az < Math.PI; az += 0.42 / Math.max(0.35, Math.cos(el))) { if (el < hairline(az, 0.05)) continue; const p = surf(az + (i % 2) * 0.12, el, 0.142); rig.head.add(ball(0.03 + (i % 3) * 0.004, i++ % 2 ? m : d, p.x, p.y, p.z, 6, 4)); }
    } },
    lang: { naam: "Lang", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.132, part: true }); fringe(rig.head, m, 4, 0.03, true);
      curtain(rig, m, 0.36, 2.0); zijlokken(rig, m);
    }, helm(rig, M, o) { const m = hairMat(o.kleur); curtain(rig, m, 0.36, 2.0); zijlokken(rig, m); } },
    staart: { naam: "Paardenstaart", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.127, part: false }); sideburns(rig.head, m);
      const a = surf(Math.PI, 0.35, 0.125); rig.head.add(cyl(0.032, 0.032, 0.03, mat(C.leather), a.x, a.y, a.z - 0.01, 8).rotateX(Math.PI / 2 - 0.3));
      hang(rig, m, [a, [0, a.y - 0.02, a.z - 0.07], [0, a.y - 0.12, a.z - 0.1], [0, a.y - 0.24, a.z - 0.08], [0, a.y - 0.34, a.z - 0.05]], [0.04, 0.045, 0.038, 0.028, 0.01]);
    }, helm(rig, M, o) { const m = hairMat(o.kleur); hang(rig, m, [[0, -0.05, -0.12], [0, -0.12, -0.15], [0, -0.22, -0.15], [0, -0.33, -0.12]], [0.03, 0.04, 0.032, 0.01]); } },
    vlecht: { naam: "Vlecht", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.128 }); sideburns(rig.head, m); fringe(rig.head, m, 5, 0.025);
      const a = surf(Math.PI, -0.35, 0.12); braid(los(rig), o.kleur, a, [0, -0.055, -0.012], 6, 0.034, over(rig));
    }, helm(rig, M, o) { braid(los(rig), o.kleur, [0, -0.08, -0.115], [0, -0.055, -0.012], 6, 0.032, over(rig)); } },
    vlechten: { naam: "Twee vlechten", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.129, part: true });
      for (const s of [-1, 1]) { const a = surf(s * 1.45, -0.25, 0.135); braid(los(rig), o.kleur, a, [s * 0.006, -0.052, 0.022], 6, 0.03, voor(rig)); }
    }, helm(rig, M, o) { for (const s of [-1, 1]) braid(los(rig), o.kleur, [s * 0.128, -0.06, 0.025], [s * 0.004, -0.052, 0.02], 6, 0.028, voor(rig)); } },
    knot: { naam: "Suebenknot", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.13 }); sideburns(rig.head, m);
      // haar naar rechts gekamd en boven het oor in een knoop gedraaid
      for (let i = 0; i < 5; i++) { const p = surf(-0.6 + i * 0.35, 0.75 - i * 0.08, 0.133); const q = surf(1.2, 0.45, 0.14); seg(rig.head, mat(i % 2 ? o.kleur : shade(o.kleur, 0.8)), p, q, 0.014, 0.018); }
      const k = surf(1.45, 0.4, 0.16); rig.head.add(ball(0.05, m, k.x, k.y, k.z, 8, 6));
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.015, 5, 10), mat(shade(o.kleur, 0.78))); t.position.set(k.x + 0.02, k.y, k.z); t.rotation.y = Math.PI / 2; rig.head.add(t);
      const e = surf(1.45, 0.4, 0.2); rig.head.add(cone(0.025, 0.06, m, e.x + 0.02, e.y - 0.03, e.z, 5).rotateZ(-0.6));
    } },
    hanenkam: { naam: "Hanenkam", build(rig, M, o) {
      hairShell(rig.head, mat(shade(rig.P.skin, 0.78)), { r: 0.1225 });
      for (let i = 0; i < 9; i++) { const t = i / 8, el = 1.0 - t * 1.9, az = el > Math.PI / 2 ? 0 : 0; const n = surf(t < 0.5 ? 0 : Math.PI, t < 0.5 ? 0.6 + t * 1.9 : Math.PI - (0.6 + t * 1.9), 1);
        const h = 0.05 + 0.06 * Math.sin(Math.PI * Math.min(1, t * 1.15)); const p = n.clone().normalize();
        const fin = box(0.03, h, 0.045, mat(i % 2 ? o.kleur : shade(o.kleur, 0.8))); fin.position.copy(surf(t < 0.5 ? 0 : Math.PI, t < 0.5 ? 0.6 + t * 1.9 : Math.PI - (0.6 + t * 1.9), 0.122 + h / 2));
        fin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p); rig.head.add(fin); }
    } },
    romeins: { naam: "Romeins", build(rig, M, o) {
      const m = hairMat(o.kleur), d = mat(shade(o.kleur, 0.82)); hairShell(rig.head, m, { r: 0.128, line: -0.08 }); sideburns(rig.head, m);
      for (let i = 0; i < 9; i++) { const az = -0.92 + i * 0.23, p = surf(az, 0.44, 0.131), b = box(0.028, 0.045 + (i % 2) * 0.01, 0.014, i % 2 ? m : d, p.x, p.y - 0.004, p.z); b.rotation.set(-0.35, az, (i % 2 ? 1 : -1) * 0.12, "YXZ"); rig.head.add(b); }
    } },
    warrig: { naam: "Warrig", build(rig, M, o) {
      const m = hairMat(o.kleur), t = [mat(o.kleur), mat(shade(o.kleur, 0.8)), mat(shade(o.kleur, 1.12))]; hairShell(rig.head, m, { r: 0.133 }); sideburns(rig.head, m); fringe(rig.head, m, 6, 0.05, true);
      for (let i = 0; i < 34; i++) { const az = i * 2.4, el = -0.35 + ((i * 11) % 34) / 34 * 1.75; if (el < hairline(az, 0.12)) continue; const p = surf(az, el, 0.128), q = surf(az + 0.35 * (i % 2 ? 1 : -1), el - 0.22, 0.166 + (i % 3) * 0.006); seg(rig.head, t[i % 3], p, q, 0.03, 0.006); }
    } },
    wildebos: { naam: "Wilde krullen", build(rig, M, o) {
      const t = [mat(o.kleur), mat(shade(o.kleur, 0.82)), mat(shade(o.kleur, 1.1))]; hairShell(rig.head, t[1], { r: 0.15, line: 0.02 }); let i = 0;
      for (let el = -0.75; el < 1.5; el += 0.3) for (let az = -Math.PI; az < Math.PI; az += 0.44 / Math.max(0.35, Math.cos(el))) { if (el < hairline(az, 0.02)) continue; const p = surf(az + (i % 2) * 0.15, el, 0.163); rig.head.add(ball(0.036 + (i % 3) * 0.006, t[i++ % 3], p.x, p.y, p.z, 6, 5)); }
    }, helm(rig, M, o) { const t = [mat(o.kleur), mat(shade(o.kleur, 0.82))]; for (let i = 0; i < 15; i++) { const a = 1.35 + (i % 8) * 0.51, p = surf(a, -0.28 - (i > 7 ? 0.34 : 0), 0.138); if (i > 7 && Math.cos(a) > -0.3) continue; rig.head.add(ball(0.034, t[i % 2], p.x, p.y, p.z, 6, 5)); } } },
    opgeschoren: { naam: "Opgeschoren", geschoren: true, build(rig, M, o) {
      const m = hairMat(o.kleur); geschoren(rig, o); baan(rig.head, m, 0.137, 0.62, 2.35);
      for (let i = 0; i < 5; i++) { const x = -0.05 + i * 0.025; seg(rig.head, mat(i % 2 ? o.kleur : shade(o.kleur, 0.82)), [x, 0.093, 0.098], [x * 1.1, 0.15, 0.045], 0.018, 0.02); }
    } },
    krijgersvlecht: { naam: "Krijgersvlecht", geschoren: true, build(rig, M, o) {
      geschoren(rig, o); baan(rig.head, hairMat(o.kleur), 0.132, 0.4, 2.2); const a = mat(o.kleur), b = mat(shade(o.kleur, 0.78));
      for (let i = 0; i < 8; i++) { const e = 0.75 + i * 0.25, q = ball(0.034, i % 2 ? a : b, (i % 2 ? 1 : -1) * 0.007, Math.sin(e) * 0.147, Math.cos(e) * 0.14, 7, 5); q.scale.set(1.15, 0.7, 1); rig.head.add(q); }
      braid(los(rig), o.kleur, [0, 0.02, -0.142], [0, -0.056, -0.008], 7, 0.034, over(rig));
    }, helm(rig, M, o) { braid(los(rig), o.kleur, [0, -0.08, -0.115], [0, -0.055, -0.012], 5, 0.032, over(rig)); } },
    topknot: { naam: "Knot bovenop", geschoren: true, build(rig, M, o) {
      const m = hairMat(o.kleur), d = mat(shade(o.kleur, 0.78)); geschoren(rig, o); baan(rig.head, m, 0.13, 0.75, 2.3);
      rig.head.add(cyl(0.026, 0.034, 0.035, mat(C.leather), 0, 0.142, -0.035, 8)); add(rig.head, ball(0.048, mat(o.kleur), 0, 0.182, -0.04, 9, 7), 1.05, 0.9, 1.05);
      const t = mesh(new THREE.TorusGeometry(0.036, 0.014, 5, 10), d); t.position.set(0, 0.182, -0.04); t.rotation.set(Math.PI / 2 - 0.3, 0, 0); rig.head.add(t);
    } },
    halflos: { naam: "Half opgestoken", build(rig, M, o) {
      const m = hairMat(o.kleur); hairShell(rig.head, m, { r: 0.13 }); sideburns(rig.head, m); curtain(rig, m, 0.3, 2.3, { punten: 0.03 });
      for (const s of [-1, 1]) seg(rig.head, mat(shade(o.kleur, 0.8)), surf(s * 1.1, 0.42, 0.13), surf(s * 2.6, 0.62, 0.137), 0.014, 0.02);
      const k = surf(Math.PI, 0.8, 0.135); rig.head.add(cyl(0.026, 0.026, 0.03, mat(C.gold), k.x, k.y - 0.004, k.z + 0.006, 8).rotateX(-0.7)); rig.head.add(ball(0.044, mat(o.kleur), k.x, k.y + 0.018, k.z - 0.018, 8, 6));
    }, helm(rig, M, o) { curtain(rig, hairMat(o.kleur), 0.3, 2.3, { punten: 0.03 }); } },
    manen: { naam: "Leeuwenmanen", build(rig, M, o) {
      const m = hairMat(o.kleur), t = [mat(o.kleur), mat(shade(o.kleur, 0.8)), mat(shade(o.kleur, 1.12))]; hairShell(rig.head, m, { r: 0.14 }); fringe(rig.head, m, 5, 0.035); manen(rig, t, 0.3);
      for (let i = 0; i < 14; i++) { const az = Math.PI + (i - 6.5) * 0.36, p = surf(az, 0.75 - (i % 2) * 0.35, 0.13), q = surf(az, 0.3 - (i % 2) * 0.35, 0.178); seg(rig.head, t[i % 3], p, q, 0.036, 0.008); }
    }, helm(rig, M, o) { manen(rig, [mat(o.kleur), mat(shade(o.kleur, 0.8)), mat(shade(o.kleur, 1.12))], 0.27); } },
    dreads: { naam: "Vilten lokken", build(rig, M, o) { const m = hairMat(shade(o.kleur, 0.9)); hairShell(rig.head, m, { r: 0.131 }); lokken(rig, o.kleur, 0.35); }, helm(rig, M, o) { lokken(rig, o.kleur, -0.2); } },
    vlechtkroon: { naam: "Vlechtkroon", build(rig, M, o) {
      const m = hairMat(o.kleur), a = mat(o.kleur), b = mat(shade(o.kleur, 0.76)); hairShell(rig.head, m, { r: 0.13, part: true }); sideburns(rig.head, m);
      for (let i = 0; i < 22; i++) { const az = (i / 22) * 6.283, p = surf(az, 0.52 + 0.1 * Math.cos(az), 0.142), q = ball(0.026, i % 2 ? a : b, p.x, p.y, p.z, 7, 5); q.scale.set(1.1, 0.85, 1.1); q.position.y += i % 2 ? 0.006 : -0.006; rig.head.add(q); }
    } },
    kalend: { naam: "Kalend", build(rig, M, o) {
      hairShell(rig.head, mat(shade(rig.P.skin, 0.96)), { r: 0.1213, line: 0.35 }); const m = hairMat(o.kleur); sideburns(rig.head, m);
      hairShell(rig.head, m, { r: 0.131, tot: (az) => 0.34 - 0.2 * Math.cos(az), vanaf: 1.2 });
    } },
  },
};

// Onder een helm: het haar in de nek en wat er verder onderuit hangt. Een wolfskop heeft zelf al een vacht in de nek.
export function onderHelm(rig, item, o) {
  if (item === haar.items.kaal || item === haar.items.hanenkam) return;
  const wolf = rig.flags.kop === "wolf"; if (!wolf && item.geschoren) geschoren(rig, o);
  else if (!wolf) { hairShell(rig.head, hairMat(o.kleur), { r: 0.1265 }); sideburns(rig.head, hairMat(o.kleur)); }
  if (!wolf || item === haar.items.vlechten) item.helm?.(rig, rig.M, o);
}
