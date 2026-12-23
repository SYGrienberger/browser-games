// Spelmodus makker zonder beeld: een missie uit de verhaallijn van een makker (data/verhaallijnen.js), vanuit je kamp.
// n: { modus: "makker", id: "titus:0" } (de makker en de hoeveelste missie). Ook voor de server.
import { LIJNEN, NODIG, LIJN_VANAF, gedaan, makkerVlag } from "../verhaallijnen.js";
import { MAKKERS } from "../makkers.js";
import { bandMet, plekVan } from "../mening.js";
import { niveau, makkerIn } from "../gebied/niveau.js";
import { zetVlag } from "../../spel/vlaggen.js";
import { metClan } from "../../spel/clan.js";
import { verdienKist, kistVan } from "../../spel/buit.js";
import { inKamp } from "../../spel/tocht.js";

const LOON = [1.2, 1.5, 2];                          // × de beloning van een gewoon gevecht in dit gebied
export const leesLijn = (id) => { const [wie, deel] = String(id).split(":"), L = Object.hasOwn(LIJNEN, wie) ? LIJNEN[wie] : null; return L?.delen[deel] ? { wie, deel: +deel, L, D: L.delen[deel] } : null; };
// de missie die hij nu heeft: { id, nodig, open } of null als zijn verhaal verteld is
export function volgendeVan(save, wie, nr) {
  const deel = gedaan(save, wie); if (deel >= LIJNEN[wie].delen.length) return null;
  return { id: `${wie}:${deel}`, deel, D: LIJNEN[wie].delen[deel], nodig: NODIG[deel], open: nr >= LIJN_VANAF && !!plekVan(save, wie) && bandMet(save, wie) >= NODIG[deel] };
}
export function makkerRegels(G, { id }) {
  const M = leesLijn(id); if (!M) throw new Error(`onbekende missie ${id}`);
  const { wie, deel, L, D } = M, nr = Math.max(LIJN_VANAF, G.nr), goud = Math.round((niveau(nr).beloning * LOON[deel]) / 5) * 5;
  const ploeg = () => ({ vijanden: D.ploeg(nr).map((v, i) => (i ? v : { ...v, intro: D.intro })), bondgenoten: [makkerIn(MAKKERS[wie], nr, 0.75), ...(D.gasten?.(nr) ?? [])] });
  return {
    M, beloning: { goud, kist: deel > 0, aandenken: deel === 2 ? L.aandenken : null },
    bg: () => D.bg, tegen: () => ploeg().vijanden[0], ploeg, baan: () => 13,
    mag: (save) => inKamp(save) && save.tocht.gebied === G.id && volgendeVan(save, wie, G.nr)?.id === id && volgendeVan(save, wie, G.nr).open,
    verwerk: (save, uit) => metClan(save, () => {
      if (!uit.gewonnen) { save.verlies++; return { eerste: false }; }
      zetVlag(save, makkerVlag(wie, deel)); save.goud += goud; save.winst++;
      const aandenken = deel === 2 && !save.band.aandenken.includes(wie);
      if (aandenken) { save.band.aandenken = [...save.band.aandenken, wie]; save.band.draagt ??= wie; }
      return { eerste: true, goud, aandenken, kist: deel > 0 ? verdienKist(save, kistVan(G.id)) : null };
    }),
  };
}
