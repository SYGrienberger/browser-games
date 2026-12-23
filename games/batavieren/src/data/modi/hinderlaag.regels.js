// Spelmodus hinderlaag zonder beeld: onderweg overvallen (data/hinderlaag.js). Gewonnen = je loopt door
// naar waar je heen ging. Ook voor de server.
import { overvaller } from "../hinderlaag.js";
import { metClan } from "../../spel/clan.js";
import { verdienKist, kistVan } from "../../spel/buit.js";
import { kom } from "../../spel/reizen.js";

export function hinderlaagRegels(G) {
  return {
    tegen: (save) => overvaller(save, G.id),
    ploeg: (save) => ({ vijanden: [overvaller(save, G.id)] }),
    baan: () => 9,
    mag: (save) => !!save.tocht.val && save.tocht.gebied === G.id,
    verwerk: (save, uit) => metClan(save, () => {
      if (!uit.gewonnen) { save.verlies++; return { buit: 0 }; }
      const { val } = save.tocht, buit = overvaller(save, G.id).beloning;
      save.goud += buit; save.winst++;
      // de vete is voorbij: van hem krijg je ook een kist
      const kist = val?.vete ? verdienKist(save, kistVan(G.id)) : null, vete = val?.vete ? save.vete.naam : null;
      if (vete) save.vete = null;
      if (val) { kom(save, val); save.tocht.rust = true; }
      return { buit, kist, vete };
    }),
  };
}
