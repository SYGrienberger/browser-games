// Een stukje verhaal afspelen dat als lijst in data/verhaal/<gebied>.js staat. Zo is een gebied tekst, en geen code.
//
//   "Tekst"                         de verteller
//   "wiske: Kom maar mee."          een personage zegt iets (met aanhalingstekens in beeld en zijn eigen stem)
//   "wiske/borst: …"                hij staat zolang in die houding (POSES in spel/figuur/houding.js)
//   { als: { ansgar: "laten" }, dan: [...], anders: [...] }      data/verhaal/voorwaarden.js: klopt()
//   { toneel: "/bg/….webp", blijft: ["b"], ik: -110 }  het doek valt, een andere plek; ik: waar jij staat
//   { op: "wiske" of [...], x: 90, van: "rechts", gewapend: true, ms }   iemand komt op, x pixels van het midden
//   { af: "wiske" of [...], naar: "rechts" }           en weer weg
//   { kijk: { wiske: 62 } }  { pose: { wiske: "borst" } }  { ligt: "wiske" }  { staat: "b" } (weer overeind)
//   { kies: "pullo", bij: { dragen: [...] } }          een keuze (data/keuzes.js), met wat je ziet gebeuren
//   { samen: [...] }  { wacht: 600 }  { wijs: ["smid"] } (alleen bij de aankomst: een bordje licht op)
//
// Wie: "ik", "b" (je tegenstander), een makker ("romein", "germaan" of zijn naam) of iemand uit data/mensen.js.
import { MENSEN } from "../mensen.js";
import { MAKKERS, romein, germaan } from "../makkers.js";
import { klopt } from "../verhaal/voorwaarden.js";
import { lookTegen, naarPose, loop_ } from "../../kern/podium.js";
import { wait, tween, ease } from "../../kern/dom.js";
import { anderToneel, maakKeuze } from "./gemeen.js";
import { ZEGT } from "../verhaal/regels.js";

const kaal = (T) => { const { helm: _h, schild: _s, wapen: _w, ...rest } = T.uitrusting; return { ...T, uitrusting: rest }; };

// ctx: van het gevecht (schermen/gevecht/verhaal.js) of van de aankomst (schermen/kamp/aankomst.js)
export async function speel(ctx, stappen) {
  const { save, V } = ctx, breed = ctx.breed ?? 640, midden = breed / 2, W = (ctx.wie ??= { ik: ctx.F?.a ?? ctx.f, b: ctx.F?.b, ...ctx.F });
  const echt = (id) => (id === "romein" ? romein(save) : id === "germaan" ? germaan(save) : id);
  const fig = (id) => W[id] ?? W[echt(id)] ?? null;
  const loop = (f, x, ms) => (V.vlug ? Promise.resolve((f.x = x)) : loop_(f, x, ms));
  const elk = (o, f) => { for (const [id, v] of Object.entries(o)) { const x = fig(id); if (x) f(x, v); } };
  // wat er al hoort te staan bij de zinnen tot het volgende toneel (data/draaiboek/)
  const komt = (l) => { const uit = []; for (const s of l) { if (s.toneel) break; if (typeof s === "string") uit.push(s); else if (s.als) uit.push(...komt((klopt(s.als, save) ? s.dan : s.anders) ?? [])); } return uit; };
  if (!V.vlug) ctx.script?.bereid(komt(stappen));
  for (const [i, s] of stappen.entries()) {
    if (typeof s === "string") {
      const z = ZEGT.exec(s);
      if (!z) { await V.zeg(s); continue; }
      const f = fig(z[1]), pose = z[2] ?? (z[1] === "b" ? null : "borst");
      if (f && pose) naarPose(f, pose, 260);
      await V.zeg(`"${z[3]}"`);
      if (f && pose) naarPose(f, "staan", 260);
    } else if (s.als) await speel(ctx, (klopt(s.als, save) ? s.dan : s.anders) ?? []);
    else if (s.samen) await Promise.all(s.samen.map((x) => speel(ctx, [x])));
    else if (s.toneel) {
      const blijft = [s.blijft ?? []].flat().map(fig);
      await anderToneel(ctx, s.toneel, [...new Set(Object.values(W))].filter((f) => f && f !== W.ik && !blijft.includes(f)));
      for (const id of Object.keys(W)) if (id !== "ik" && !blijft.includes(W[id])) delete W[id];
      if (!V.vlug) ctx.script?.bereid(komt(stappen.slice(i + 1)));
      if (W.ik) { W.ik.x = midden + (s.ik ?? -110); W.ik.yaw = 62; W.ik.val = 0; }
    } else if (s.op) {
      const links = s.van === "links", ids = [s.op].flat();
      await Promise.all(ids.map((id0, i) => {
        const id = echt(id0), T = MAKKERS[id] ?? MENSEN[id], buiten = links ? -80 - i * 60 : breed + 80 + i * 60, doel = midden + (s.x ?? 90) + i * 62;
        const f = (W[id] = ctx.figuur(lookTegen(s.gewapend ? T : kaal(T)), s.van === "er" ? doel : buiten, links ? 62 : -62));
        return (s.van === "er" ? Promise.resolve() : loop(f, doel, s.ms ?? 1500 + i * 150)).then(() => { f.x = doel; f.yaw = links ? 40 : -40; });
      }));
    } else if (s.af) {
      const links = s.naar === "links", ids = [s.af].flat();
      await Promise.all(ids.map((id, i) => { const f = fig(id); if (!f) return null; f.yaw = links ? -62 : 62; return loop(f, links ? -120 - i * 40 : breed + 120 + i * 40, s.ms ?? 1500); }));
    } else if (s.kijk) elk(s.kijk, (f, v) => { f.yaw = v; });
    else if (s.pose) elk(s.pose, (f, v) => naarPose(f, v, 300));
    else if (s.ligt) { const f = fig(s.ligt); if (f) await tween(V.vlug ? 10 : 600, (t) => { f.val = ease(t); }); }
    else if (s.staat) { const f = fig(s.staat); if (f) { const v = f.val; await tween(V.vlug ? 10 : 700, (t) => { f.val = Math.min(v, 1 - ease(t)); }); naarPose(f, "staan", 300); f.adem = true; } }
    else if (s.kies) await maakKeuze(ctx, s.kies, s.bij ? (optie) => speel(ctx, s.bij[optie] ?? []) : null);
    else if (s.wijs) ctx.wijs?.(s.wijs);
    else if (s.wacht) await wait(V.vlug ? 60 : s.wacht);
    else throw new Error(`onbekende stap in een scène: ${JSON.stringify(s)}`);
  }
}
