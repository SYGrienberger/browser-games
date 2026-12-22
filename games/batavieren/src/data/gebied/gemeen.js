// Wat elk verhaalgebied deelt: de ladder op de kaart (vier verhaalgevechten + vrij spel), de
// regels die een tegenstander zegt nadat je hem voor het eerst verslaat, en het vrije spel.
import { vrijTegen } from "../vrijspel.js";
import { bewaar } from "../../kern/opslag.js";
import { erbijTekst, kistKnop } from "./kistregel.js";
import { ga } from "../../kern/schermen.js";
import { wait, tween, ease } from "../../kern/dom.js";
import { naarPose, loop_ } from "../../kern/podium.js";
import { handel, Nee } from "../../kern/handel.js";
import { KEUZES } from "../keuzes.js";
import { gekozen, keuzeBij, meter, schuifTekst, metMeter } from "../../spel/keuzes.js";

// Het kaartpaneel: verhaalgevechten (0 … lijst.length-1) en daaronder vrij spel.
export function verhaalLadder(G, save) {
  const v = G.stand(save), rij = [];
  G.verhaal.forEach((_, n) => {
    const t = G.tegen(save, n), status = n < v ? "gehad" : n === v ? "nu" : "dicht";
    rij.push({
      n, baas: !!t.baas, status,
      naam: status !== "dicht" ? t.naam : t.baas ? G.baasNaam : "???",
      knop: status === "nu" ? (t.baas ? "⚔ Baas" : "⚔ Vecht") : status === "gehad" && n >= (G.herhaal ?? 0) ? `+${Math.round(t.beloning / 2)}` : null,
    });
  });
  if (G.vrijOpen(save)) {
    const t = vrijTegen(save, G);
    rij.push({ n: "vrij", vrij: true, status: "nu", naam: `Vrij spel: ${t.naam}`, knop: `Vecht +${t.beloning}` });
  } else rij.push({ n: "vrij", vrij: true, status: "dicht", naam: "Vrij spel: na je eerste zege hier" });
  return rij;
}

// Een keuze in het verhaal (data/keuzes.js): de meter met twee knoppen, de reactie, en dan pas bewaren. Dat
// laatste nadat de server het gevecht heeft nagespeeld (anders kent hij het nog niet als gewonnen).
// Sluit je het spel halverwege, dan vraagt het kamp het later alsnog (schermen/kamp.js).
//   bij(optie)  (optioneel) wat er in beeld gebeurt terwijl hij reageert; anders staat hij op en loopt weg
export async function maakKeuze(ctx, id, bij = null) {
  const { save, V, F } = ctx, K = KEUZES[id], b = F.b;
  if (gekozen(save, id)) return;
  V.weg();
  const optie = await ctx.kies(K.vraag, Object.entries(K.opties).map(([o, { tekst, schuif, goud }]) => [tekst, o, schuif, goud])), O = K.opties[optie], van = meter(save);
  const beeld = bij ? bij(optie) : O.blijft ? null : tween(700, (t) => { b.val = Math.min(b.val, 1 - ease(t)); }).then(() => naarPose(b, "staan", 300));
  for (const r of O.na) await V.zeg(r);
  await beeld;
  if (!bij && !O.blijft) { b.yaw = 62; await loop_(b, ctx.breed + 120, 1500); }
  await Promise.race([ctx.gemeld(), wait(3000)]);
  try { handel("kies", { keuze: id, optie }); } catch (e) { if (!(e instanceof Nee)) throw e; }
  if (metMeter(id)) ctx.schoof = { van, stand: meter(save), wat: schuifTekst(id, optie) };      // de uitslag laat de meter schuiven
}

// Na een eerste overwinning: de tegenstander zegt nog iets (T.na), met zijn eigen stem, en soms
// kies jij wat er met hem gebeurt (maakKeuze).
// extra: regels van de verteller daarna ({ …: tekst }).
export async function zegNa(ctx, extra = null) {
  const { T, V, F } = ctx, keuze = keuzeBij(ctx.gebied.id, ctx.n);
  if (!T.na?.length) return;
  V.vlug = false; ctx.verberg();
  F.b.adem = true;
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
  ctx.uitslag({
    titel: gewonnen ? "OVERWINNING!" : "VERSLAGEN",
    sub: gewonnen ? `+${buit - bonus} sestertii${bonus ? ` · +${bonus} van het publiek` : ""} · ${stand.w} vrije ${stand.w === 1 ? "overwinning" : "overwinningen"}${erbijTekst(r)}` : "+3 sestertii. De volgende is misschien makkelijker.",
    feest: gewonnen ? 40 : 0,
    knoppen: [
      ["⚔ Volgende tegenstander", () => ga("gevecht", G.id, "vrij"), true],
      kistKnop(r, G.id),
      ["⛺ Naar het kamp", () => ga("kamp", G.id)],
      ["🗺 Naar de kaart", () => ga("reis")],
    ],
  });
}
