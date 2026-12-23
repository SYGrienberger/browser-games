// Spelmodus overleven zonder beeld: golf na golf; wat een golf oplevert. Ook voor de server.
// save.overleven = { beste, run: { golf, wond, krachten, keuze } | null }. krachten: wat je na de golven koos (krachten.js); keuze: de drie
// waar je nu uit mag kiezen (kies je niet, dan vervalt dat na de volgende golf). wond: hoe gewond je aan de run begon; je leven zelf
// staat in save.tocht (spel/tocht.js). Weglopen stopt de run (kom in spel/reizen.js).
import { metBeloning } from "../../spel/moves.js";
import { verdienKist, kistVan, KIST_PER } from "../../spel/buit.js";
import { kansenNa, geefKrachten } from "./krachten.js";
import { golfVijanden, GOLF_BELONING, HERSTEL } from "./golven.js";

export const overleefStand = (save) => (save.overleven ??= { beste: 0, run: null });
export const golfVan = (save) => overleefStand(save).run?.golf ?? 1;

export function overlevenRegels(G) {
  return {
    tegen: (save) => golfVijanden(G, golfVan(save))[0],
    ploeg: (save) => ({ vijanden: golfVijanden(G, golfVan(save)) }),
    baan: () => 11,
    versterk: (save, ik) => geefKrachten(ik, overleefStand(save).run?.krachten),
    mag: (save) => G.open(save) && G.vrijOpen(save),
    // je wonden zijn al bijgewerkt (naGevecht); hier krijg je een deel terug
    verwerk: (save, uit) => metBeloning(save, () => {
      const S = overleefStand(save), k = golfVan(save);
      if (uit.gewonnen) {
        save.winst++; save.goud += GOLF_BELONING * k;
        const wond = S.run?.wond ?? uit.wondVoor ?? 0, t = save.tocht;
        t.wond = Math.min(t.wond, Math.max(wond, t.wond - Math.round(uit.maxHp * HERSTEL)));
        const krachten = S.run?.krachten ?? [];
        S.run = { golf: k + 1, wond, krachten, keuze: kansenNa(save, k, krachten) };
        S.beste = Math.max(S.beste, k);
        return { golf: k, buit: GOLF_BELONING * k, kist: k % KIST_PER === 0 ? verdienKist(save, kistVan(G.id)) : null };
      }
      save.verlies++; S.run = null; S.beste = Math.max(S.beste, k - 1);
      return { golf: k };
    }),
    opgeven: (save) => { const S = overleefStand(save); S.beste = Math.max(S.beste, golfVan(save) - 1); S.run = null; },
  };
}
