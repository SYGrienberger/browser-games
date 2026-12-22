// Spelmodus oorlog zonder beeld: een aanval in een clanoorlog, tegen de ghost van iemand van de andere clan (of tegen
// een computerclan). Het spel begint hem met { modus: "oorlog", tegen: nummer }; wie dat is, weet alleen de server. Die maakt er
// { modus: "oorlog", aanval, vechter } van (worker/api/clanoorlog.js), nooit iets wat de speler zelf stuurt.
import { metClan } from "../../spel/clan.js";
import { sterrenVan, GOUD_PER_STER } from "../clanoorlog.js";

export function oorlogRegels(G, { vechter = null }) {
  return {
    viaServer: true,                       // zonder server is er geen gevecht (schermen/gevecht/opzet.js)
    telt: false,                           // niet voor je overwinningen en verliezen op de ranglijst
    tegen: () => vechter, ploeg: () => ({ vijanden: [vechter] }), baan: () => 9,
    mag: (save) => !!vechter && G.open(save),
    verwerk: (save, uit) => metClan(save, () => {
      const sterren = sterrenVan(uit), goud = sterren * GOUD_PER_STER;
      save.goud += goud;
      return { sterren, goud };
    }),
  };
}
