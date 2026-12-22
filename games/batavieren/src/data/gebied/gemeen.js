// Wat elk verhaalgebied deelt: de ladder op de kaart (vier verhaalgevechten + vrij spel), de
// regels die een tegenstander zegt nadat je hem voor het eerst verslaat, en het vrije spel.
import { vrijTegen } from "../vrijspel.js";
import { bewaar } from "../../kern/opslag.js";
import { kistTekst, kistKnop } from "./kistregel.js";
import { ga } from "../../kern/schermen.js";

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

// Na een eerste overwinning: de tegenstander zegt nog iets (T.na), met zijn eigen stem.
export async function zegNa(ctx) {
  const { T, V, F } = ctx;
  if (!T.na?.length) return;
  V.vlug = false; ctx.verberg();
  F.b.adem = true;
  for (const r of T.na) await V.zeg(r);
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
  const { buit, bonus, stand, kist } = G.verwerk(save, "vrij", ctx.uit);
  bewaar();
  ctx.uitslag({
    titel: gewonnen ? "OVERWINNING!" : "VERSLAGEN",
    sub: gewonnen ? `+${buit - bonus} sestertii${bonus ? ` · +${bonus} van het publiek` : ""} · ${stand.w} vrije ${stand.w === 1 ? "overwinning" : "overwinningen"}${kistTekst({ kist })}` : "+3 sestertii. De volgende is misschien makkelijker.",
    feest: gewonnen ? 40 : 0,
    knoppen: [
      ["⚔ Volgende tegenstander", () => ga("gevecht", G.id, "vrij"), true],
      kistKnop({ kist }, G.id),
      ["⛺ Naar het kamp", () => ga("kamp", G.id)],
      ["🗺 Naar de kaart", () => ga("reis")],
    ],
  });
}
