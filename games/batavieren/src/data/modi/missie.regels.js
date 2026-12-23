// Spelmodus missie zonder beeld: wie er vechten en wat het oplevert. Ook voor de server.
import { MISSIES, lees } from "../missies.js";
import { heeftVlag, zetVlag } from "../../spel/vlaggen.js";
import { geef } from "../../spel/inventaris.js";
import { metBeloning } from "../../spel/moves.js";
import { verdienKist } from "../../spel/buit.js";

export const missieVlag = (id) => `missie:${id}`;
export const missieGedaan = (save, id) => heeftVlag(save, missieVlag(id));

export function missieRegels(G, { id }) {
  const M = MISSIES[id];
  if (!M) throw new Error(`onbekende missie ${id}`);
  const ploeg = (save) => {
    const p = M.ploeg(save);
    // de verteller leest de intro van de missie (bij de eerste vijand)
    p.vijanden = p.vijanden.map((v, i) => (i === 0 ? { ...v, intro: lees(M.intro, save) } : v));
    return p;
  };
  return {
    M,
    ...(M.bg ? { bg: () => M.bg } : {}),
    tegen: (save) => ploeg(save).vijanden[0],
    ploeg,
    baan: () => M.baan ?? 11,
    mag: (save) => M.gebied === G.id && M.open(save),
    // gewonnen: de eerste keer de beloning en een vlag; daarna alleen de overwinning
    verwerk: (save, uit) => metBeloning(save, () => {
      if (!uit.gewonnen) { save.verlies++; return { eerste: false }; }
      const eerste = !missieGedaan(save, id), B = M.beloning ?? {};
      let item = null, kist = null;
      if (eerste) {
        zetVlag(save, missieVlag(id));
        save.goud += B.goud ?? 0;
        if (B.kist) kist = verdienKist(save, B.kist);
        if (B.item) item = geef(save, B.item.basis, B.item);
      }
      save.winst++;
      return { eerste, goud: eerste ? B.goud ?? 0 : 0, item, kist };
    }),
  };
}
