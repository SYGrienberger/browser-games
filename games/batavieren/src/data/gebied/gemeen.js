// Wat elk verhaalgebied deelt: de regels die een tegenstander zegt nadat je hem voor het eerst verslaat, en het vrije spel.
import { bewaar } from "../../kern/opslag.js";
import { verder, uitslagDood } from "./afloop.js";
import { erbijTekst, kistKnop, moveKnop } from "./kistregel.js";
import { doek } from "../../ui/onderdelen.js";
import { ga } from "../../kern/schermen.js";
import { wait, tween, ease } from "../../kern/dom.js";
import { naarPose, loop_ } from "../../kern/podium.js";
import { handel, Nee } from "../../kern/handel.js";
import { KEUZES } from "../keuzes.js";
import { gekozen, keuzeBij, tekstVan, meter, schuifTekst, metMeter } from "../../spel/keuzes.js";

// Een keuze in het verhaal (data/keuzes.js): de meter met twee knoppen, de reactie, en dan pas bewaren. Dat
// laatste nadat de server het gevecht heeft nagespeeld (anders kent hij het nog niet als gewonnen).
// Sluit je het spel halverwege, dan vraagt het kamp het later alsnog (schermen/kamp.js).
//   bij(optie)  (optioneel) wat er in beeld gebeurt terwijl hij reageert; anders staat hij op en loopt weg
export async function maakKeuze(ctx, id, bij = null) {
  const { save, V, F } = ctx, K = KEUZES[id], b = F.b;
  if (gekozen(save, id)) return;
  V.weg();
  const optie = await ctx.kies(tekstVan(save, id, K.vraag), Object.entries(K.opties).map(([o, { tekst, schuif, goud }]) => [tekst, o, schuif, goud])), O = K.opties[optie], van = meter(save);
  const beeld = bij ? bij(optie) : O.blijft ? null : tween(700, (t) => { b.val = Math.min(b.val, 1 - ease(t)); }).then(() => naarPose(b, "staan", 300));
  for (const r of tekstVan(save, id, O.na)) await V.zeg(r);
  await beeld;
  if (!bij && !O.blijft) { b.yaw = 62; await loop_(b, ctx.breed + 120, 1500); }
  await Promise.race([ctx.gemeld(), wait(3000)]);
  try { handel("kies", { keuze: id, optie }); } catch (e) { if (!(e instanceof Nee)) throw e; }
  if (metMeter(id)) ctx.schoof = { van, stand: meter(save), wat: schuifTekst(id, optie) };      // de uitslag laat de meter schuiven
}

// Een nieuw toneel in dezelfde scène: het doek valt, de plek verandert (bg), wie er niet hoort is weg.
export async function anderToneel(ctx, bg, weg = []) {
  const { stage, V } = ctx, D = doek(stage, false), snel = () => (V.vlug ? 150 : 1200);
  V.weg(); D.dicht(); await wait(snel());
  const beeld = stage.querySelector("img.bg"); if (beeld) beeld.src = bg; ctx.script?.leeg();
  for (const f of weg) { f.canvas.style.display = "none"; if (f.schaduw) f.schaduw.style.display = "none"; }
  D.open(); await wait(snel()); D.el.remove();
}

// Na een eerste overwinning: de tegenstander zegt nog iets (T.na), met zijn eigen stem, en soms
// kies jij wat er met hem gebeurt (maakKeuze).
// extra: regels van de verteller daarna ({ …: tekst }).
export async function zegNa(ctx, extra = null) {
  const { T, V, F } = ctx, keuze = keuzeBij(ctx.gebied.id, ctx.n);
  if (!T.na?.length) return;
  V.vlug = false; ctx.verberg();
  F.b.adem = true; ctx.script?.bereid([...T.na, ...Object.values(extra ?? {})]);
  for (const r of T.na) await V.zeg(r);
  if (keuze) await maakKeuze(ctx, keuze);
  for (const r of Object.values(extra ?? {})) await V.zeg(r);
  V.stop(); V.weg(); ctx.overslaan.remove();
}

// Vrij spel: beiden lopen binnen en het gaat meteen los.
export async function vrijIntro(ctx) {
  const { F, plek, T } = ctx;
  await Promise.all([ctx.loop(F.a, plek("a"), 1200), ctx.loop(F.b, plek("b"), 1300)]);
  await ctx.aankondiging("VRIJ SPEL", `${T.naam} · ${T.titel}`, 1200, 10);
}

// (de beloning zelf: G.verwerk, zie gebied/beloning.js)
export function vrijUitslag(ctx, gewonnen) {
  const { save, gebied: G } = ctx;
  const r = G.verwerk(save, "vrij", ctx.uit), { buit, bonus, stand } = r;
  bewaar();
  if (!gewonnen) return uitslagDood(ctx);
  ctx.uitslag({
    titel: "OVERWINNING!", r, sub: `+${buit - bonus} sestertii${bonus ? ` · +${bonus} van het publiek` : ""} · ${stand.w} vrije ${stand.w === 1 ? "overwinning" : "overwinningen"}${erbijTekst(r)}`, feest: 40,
    knoppen: [["⚔ Wie is de volgende?", () => ga("ontmoeting", G.id, "vrij"), true], verder(false), kistKnop(r, G.id), moveKnop(r, G.id)],
  });
}
