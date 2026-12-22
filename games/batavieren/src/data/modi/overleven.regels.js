// Spelmodus overleven zonder beeld: golf na golf; wat een golf oplevert. Ook voor de server.
// save.overleven = { beste, run: { golf, hp } | null }.
import { metClan } from "../../spel/clan.js";
import { verdienKist, kistVan, KIST_PER } from "../../spel/buit.js";
import { golfVijanden, GOLF_BELONING, HERSTEL } from "./golven.js";

export const overleefStand = (save) => (save.overleven ??= { beste: 0, run: null });
export const golfVan = (save) => overleefStand(save).run?.golf ?? 1;

export function overlevenRegels(G) {
  return {
    tegen: (save) => golfVijanden(G, golfVan(save))[0],
    ploeg: (save) => { const run = overleefStand(save).run; return { vijanden: golfVijanden(G, golfVan(save)), speler: run?.hp != null ? { hp: run.hp } : {} }; },
    baan: () => 11,
    mag: (save) => G.open(save),
    // uit.hp / uit.maxHp: hoe je erbij staat na de golf
    verwerk: (save, uit) => metClan(save, () => {
      const S = overleefStand(save), k = golfVan(save);
      if (uit.gewonnen) {
        save.winst++; save.goud += GOLF_BELONING * k;
        S.run = { golf: k + 1, hp: Math.min(uit.maxHp, uit.hp + Math.round(uit.maxHp * HERSTEL)) };
        S.beste = Math.max(S.beste, k);
        return { golf: k, buit: GOLF_BELONING * k, kist: k % KIST_PER === 0 ? verdienKist(save, kistVan(G.id)) : null };
      }
      save.verlies++; S.run = null; S.beste = Math.max(S.beste, k - 1);
      return { golf: k };
    }),
    opgeven: (save) => { const S = overleefStand(save); S.beste = Math.max(S.beste, golfVan(save) - 1); S.run = null; },
  };
}
