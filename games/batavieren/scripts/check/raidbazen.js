import "./hulp/scherm.js";
import { faal } from "./hulp.js";

// de raidbazen (docs/raidbazen.md): elke aanval speelt helemaal af zonder scherm, raakt de speler en laat alles
// weer staan zoals het was; en het toneel staat goed in de arena, van welke kant de baas ook komt
{
  const { Baastoneel } = await import("../../src/kern/baastoneel.js"), { BAASAANVALLEN } = await import("../../src/spel/baasaanvallen.js"), { BAZEN } = await import("../../src/spel/raidbazen.js");
  const look = (wapen) => ({ ch: { huid: 2, lengte: 1, buik: 1, schouders: 1 }, haar: { id: "knot", kleur: "#c0581e" }, baard: { id: "kort" }, wapen: { id: wapen }, schild: { id: "geen" } });
  const heel = (o) => (typeof o === "number" ? Number.isFinite(o) : Object.values(o).every(heel)), ids = new Set(), DT = 1 / 40;
  if (Object.keys(BAZEN).join() !== Object.keys(BAASAANVALLEN).join()) faal("raidbazen: niet elke baas heeft een model en aanvallen");
  for (const [baas, { aanvallen }] of Object.entries(BAASAANVALLEN)) {
    if (aanvallen.length !== 4) faal(`${baas} heeft ${aanvallen.length} aanvallen in plaats van 4`);
    const T = new Baastoneel(baas, look("hasta")), rust = Object.keys(T.B.rust);
    for (const A of aanvallen) {
      const wat = `${baas}: ${A.id}`, op = (l) => l.every(([t], i) => t > 0 && t < A.duur && (!i || t >= l[i - 1][0]));
      if (ids.has(A.id)) faal(`${wat} bestaat twee keer`); ids.add(A.id);
      if (!A.naam || !A.tekst || !A.regel || !(A.piek < A.duur) || !op(A.b) || !op(A.h) || !op(A.los)) faal(`${wat} is niet compleet, of de tijden kloppen niet`);
      for (const [, h] of A.b) for (const k in h) if (!rust.includes(k)) faal(`${wat}: ${baas} heeft geen "${k}"`);
      let geraakt = false, goed = true, n = 0; T.begin(A.id);
      while (T.bezig && n++ < A.duur / DT + 5) { T.stap(DT); geraakt ||= T.hflits > 0; goed &&= heel(T.hs) && heel(T.h.pose) && heel(T.hpunt.position.toArray()) && heel(T.bpunt.position.toArray()) && (!T.nu || heel(T.nu)); }
      if (T.bezig) faal(`${wat} houdt niet op`); if (!geraakt) faal(`${wat} raakt de speler nooit`); if (!goed) faal(`${wat} geeft een kapotte houding`);
      if (T.hs.zicht !== 1 || T.golf.visible || T.wortels.some((w) => w.visible)) { T.stap(DT); if (T.hs.zicht !== 1 || T.golf.visible || T.wortels.some((w) => w.visible)) faal(`${wat} laat iets achter`); }
    }
    for (const [held, van] of [[{ x: -1, z: 0.9 }, { x: 1, z: -0.95 }], [{ x: 2, z: 0 }, { x: -1, z: 1.7 }]]) {
      T.nieuw(); T.stap(0); T.zetNeer(held, van); const h = T.waar("held"), b = T.waar("baas"), ver = Math.hypot(van.x - held.x, van.z - held.z), k = T.lengte / ver, gelijk = (p, q) => Math.abs(p - q) < 0.01;
      if (!gelijk(h.x, held.x) || !gelijk(h.z, held.z) || !gelijk(b.x, held.x + (van.x - held.x) * k) || !gelijk(b.z, held.z + (van.z - held.z) * k)) faal(`${baas}: het toneel staat niet waar de baas en zijn doelwit staan`);
    }
    T.weg();
  }
}
