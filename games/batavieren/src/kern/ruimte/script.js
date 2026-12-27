// Het verhaal in 3D: bij een zin van de verteller gebeurt er iets in de ruimte (data/draaiboek/: welk stukje zin, wat er dan
// gebeurt). Een struik ritselt als iemand eruit komt, de lampjes gaan uit bij "uit". Alleen beeld; overslaan mag altijd.
//
//   B.script.bereid(zinnen)   zet klaar wat er al hoort te staan, en verstopt wie nog moet opkomen
//   B.script.regel(zin)       [[plek in de zin, wat dan]], voor de verteller (V.bij)
//   B.script.kreet(zin)       meteen, tijdens het gevecht (B.roep: een baas die verandert): losse dingen verdwijnen vanzelf weer
//   B.script.opkomst(id)      klaar als iemand op zijn plek staat (null: hij komt gewoon van de rand)
//   B.script.af() / rust() / leeg()    alles in de eindstand / het gevecht begint / een andere plek
import { DRAAIBOEK } from "../../data/draaiboek/index.js";
import { GROND, loop_, naarPose } from "../podium.js";
import { tween, wait } from "../dom.js";
import { PX_PER_M } from "../../spel/pixel.js";
import { groep } from "./bouw.js";
import { STUKKEN } from "./stukken/index.js";
import { OPKOMST } from "./opkomst.js";
import { weer } from "./weer.js";
import { straalVan } from "./decor.js";
import { metSchaduw } from "./figuren.js";
import * as S from "../geluid.js";

const klem = (v, a, b) => Math.max(a, Math.min(b, v));
export const zinnenBij = (zin) => Object.entries(DRAAIBOEK).filter(([stuk]) => zin.includes(stuk)).map(([stuk, wat]) => [zin.indexOf(stuk), wat]);

export function maakScript(B) {
  const { ruimte: R } = B, dingen = new Map(), wachtOp = new Map(), midden = B.BREED / 2, straal = straalVan(B);
  const LICHT = { sterk: 1, tint: [1, 1, 1], nevel: ["#8a9298", 0] }, doel = structuredClone(LICHT), nu = { sterk: 1, tint: [1, 1, 1], nevel: 0 };
  let buien = [], tijd = performance.now(), kantel = 0, scheef = 0;
  const doelX = (id) => (B.g.s[id] && B.plek ? B.plek(id) : B.F[id]?.x ?? midden);
  // waar iets staat: x pixels van het midden, of van iemand (bij)
  const plekVan = (e) => { const f = B.F[e.bij], x = (f ? doelX(e.bij) - midden : 0) + (e.x ?? 0), m = klem(x / PX_PER_M, -straal + 0.8, straal - 0.8); return [m, klem(e.z ?? (e.bij ? (f?.vast_z ?? 0) - 0.5 : -2.4), -Math.sqrt(Math.max(0, (straal - 0.7) ** 2 - m * m)), 4)]; };

  function zet(e, { klaar = false, kort = false } = {}) {
    const id = e.id ?? e.ding, er = dingen.get(id); if (er) return er;
    const stuk = STUKKEN[e.ding](e.o ?? {}), W = groep(null, plekVan(e)[0], 0, plekVan(e)[1]); W.rotation.y = ((e.draai ?? 0) * Math.PI) / 180; W.add(stuk.g);
    (stuk.plat ? R.grond : R.los).add(W); if (!stuk.plat && e.ding !== "menigte") metSchaduw(W);
    const D = { e, stuk, W, groei: klaar ? 1 : 0, a: 0, ms: 0, kort, k: 1 }; dingen.set(id, D); return D;
  }
  const weg = (id) => { dingen.get(id)?.W.removeFromParent(); dingen.delete(id); };

  // één gebeurtenis
  function doe(e, kort = false) {
    if (e.wacht) return wait(e.wacht).then(() => B.stage.isConnected && doe({ ...e, wacht: 0, id: e.id ?? e.ding }, kort));
    if (e.geluid) S.speel(e.geluid, { vol: e.vol ?? 0.6, toon: e.toon ?? 1 });
    if (e.op) kom(e);
    if (e.ding) { const D = zet(e, { kort }); if (!e.stil) { D.ms ||= e.ms ?? 1500; D.weg ||= e.weg; } }
    if (e.licht !== undefined) { doel.sterk = e.licht; doel.tint = e.tint ?? [1, 1, 1]; }
    if (e.nevel !== undefined) doel.nevel = [e.kleur ?? "#8a9298", e.nevel];
    if (e.weer) buien.push(weer(B, e.weer, e.duur === 0 ? 0 : (e.duur ?? 4500)));
    if (e.schok) { B.schud?.(); if (e.schok > 1) wait(260).then(() => B.schud?.()); }
    if (e.kantel !== undefined) kantel = e.kantel;
    if (e.kijk) B.regie?.kijk(...e.kijk, e.ms ?? 3500);
    return null;
  }

  // ---- iemand komt op
  const wieKomt = (e) => (e.wie === "zij" ? Object.keys(B.F).filter((id) => B.g.s[id]?.team === "b") : [e.wie ?? "b"]).filter((id) => B.F[id]);
  function verstop(e) {
    for (const id of wieKomt(e)) {
      if (wachtOp.has(id)) continue;
      const f = B.F[id], O = OPKOMST[e.op], x = doelX(id), z = f.vast_z ?? 0; let klaar; const af = new Promise((r) => { klaar = r; });
      const ding = O.ding && { ding: O.ding, o: { ...O.o, ...e.o }, id: `op-${id}`, x: x - midden, z: z + O.z, ms: e.ms ?? 1500, weg: O.weg };
      const H = { x, z, naarPose, loop: (...a) => (P.af ? null : loop_(...a)), tween: (ms, fn) => (P.af ? null : tween(ms, (t) => { if (!P.af) fn(t); })), wacht: (ms) => (P.af ? null : wait(ms)) }, P = { f, O, H, ding, af: false, begon: false, klaar, belofte: af };
      wachtOp.set(id, P); f.x = x; O.begin(f, H); if (ding && !O.weg) zet(ding, { klaar: true });
    }
  }
  function kom(e) {
    verstop(e);
    for (const id of wieKomt(e)) {
      const P = wachtOp.get(id); if (P.begon || P.af) continue; P.begon = true;
      if (P.ding) doe(P.ding); if (P.O.geluid) S.speel(P.O.geluid, { vol: 0.7 }); if (P.O.weer) doe({ weer: P.O.weer, duur: 1600 }); if (P.O.schok) doe({ schok: 2 });
      Promise.resolve(P.O.kom(P.f, P.H)).then(() => staat(P));
    }
  }
  function staat(P) { if (P.af) return; P.af = true; Object.assign(P.f, { x: P.H.x, z: P.H.z, vast_z: P.H.z, zicht: 1, grond: GROND, val: 0 }); P.klaar(); }

  const bereid = (zinnen) => { for (const z of zinnen) for (const [, wat] of zinnenBij(z)) for (const e of wat) { if (e.staat) zet(e, { klaar: true }); if (e.op) verstop(e); } };
  function af() { for (const P of wachtOp.values()) staat(P); wachtOp.clear(); }
  function leeg() { af(); B.terrein?.weg(); B.tribune?.weg(); for (const id of [...dingen.keys()]) weg(id); for (const b of buien.splice(0)) b(); Object.assign(doel, structuredClone(LICHT)); kantel = 0; }
  // het gevecht begint: het licht weer gewoon, en alles uit het verhaal gaat weg (wie er kijkt: schermen/gevecht/publiek.js)
  function rust() { af(); for (const b of buien.splice(0)) b(); Object.assign(doel, structuredClone(LICHT)); kantel = 0; for (const D of dingen.values()) D.klaarmee = true; }

  function frame(t) {
    const dt = Math.min(0.1, (t - tijd) / 1000), L = R.L; tijd = t; const k = 1 - Math.exp(-dt * 3.2);
    nu.sterk += (doel.sterk - nu.sterk) * k; doel.tint.forEach((v, i) => { nu.tint[i] += (v - nu.tint[i]) * k; }); nu.nevel += (doel.nevel[1] - nu.nevel) * k * 0.6;
    R.D.licht.sterk = nu.sterk; R.D.licht.tint = nu.tint; if (nu.nevel > 0.01) R.sluier(doel.nevel[0], nu.nevel);
    if (Math.abs(kantel - scheef) > 0.02 || kantel) { scheef += (kantel - scheef) * k * 0.5; B.wereld.style.transform = Math.abs(scheef) < 0.03 ? "" : `rotate(${scheef.toFixed(2)}deg) scale(${(1 + Math.abs(scheef) * 0.033).toFixed(3)})`; }
    for (const [id, D] of [...dingen]) {
      if (D.ms) D.a = Math.min(1, D.a + (dt * 1000) / D.ms);
      D.groei = klem(D.groei + (D.klaarmee ? -dt * 3 : dt * 3.2), 0, 1);
      // wat tussen de camera en het gevecht komt, krimpt weg
      const p = D.W.position, voor = D.stuk.plat ? 0 : L.voor(p.x, p.z); D.k += ((voor > 1.5 && Math.abs(L.opzij(p.x, p.z)) < 3.4 ? 0 : 1) - D.k) * (1 - Math.exp(-dt * 9));
      D.W.scale.setScalar(Math.max(0.001, D.groei * D.k)); D.W.visible = D.groei * D.k > 0.02; D.stuk.leef?.(t / 1000, D.a);
      if (D.a >= 1 && (D.weg || D.kort)) { D.over = (D.over ?? 0) + dt; if (D.over > (D.weg ? 0 : 1.6)) D.klaarmee = true; }
      if (D.klaarmee && D.groei <= 0) weg(id);
    }
  }
  B.script = {
    bereid, af, rust, leeg, frame, doe,
    regel: (zin) => zinnenBij(zin).map(([plek, wat]) => [plek, () => wat.forEach((e) => doe(e))]),
    kreet: (zin) => { for (const [, wat] of zinnenBij(zin)) wat.forEach((e) => doe({ z: -2.6, ...e, id: `kreet-${e.id ?? e.ding}`, staat: false }, true)); },
    opkomst: (id) => wachtOp.get(id)?.belofte ?? null,
    dingen,
  };
  if (!B.schud) B.schud = () => { B.stage.classList.remove("schud"); void B.stage.offsetWidth; B.stage.classList.add("schud"); };
  return B.script;
}
