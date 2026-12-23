// Armpje drukken in beeld (spel/kampspel.js): je leest zijn teken en kiest je zet. Het hele potje gaat aan het eind in één
// handeling naar de server. Wat zijn teken betekende, zie je na elke zet: zo leer je hem kennen.
import { save } from "../../kern/opslag.js";
import { MAKKERS } from "../../data/makkers.js";
import { ZETTEN, TEKENS, DREMPEL, armPlan, armStand } from "../../spel/kampspel.js";
import { menukaart, menuknoppen, knop, uitlegregel, balk } from "../../ui/onderdelen.js";
import { probeer } from "./vuur.js";
import * as S from "../../kern/geluid.js";

const UITLEG = "Duwen wint van draaien, draaien wint van houden, houden wint van duwen.";
const DEED = { duw: "duwde", houd: "hield tegen", draai: "draaide zijn pols" };
export function armpje(scherm, wie, klaar) {
  const { naam } = MAKKERS[wie], K = menukaart(scherm, "ARMPJE DRUKKEN"); let plan = armPlan(save, wie), zetten = [];
  K.bijSluiten(klaar);
  function teken(bericht = `Jullie ellebogen staan op de ton. ${UITLEG}`) {
    const { stand, n } = armStand(plan, zetten);
    K.vul(balk("Jouw arm", (stand + DREMPEL) / (2 * DREMPEL), stand > 0 ? `+${stand}` : `${stand}`, "Helemaal vol: jij wint. Leeg: hij wint."), uitlegregel(bericht), uitlegregel(`${TEKENS[wie][plan[n]]} Wat doe jij?`),
      menuknoppen(...Object.entries(ZETTEN).map(([z, t], i) => knop(t, () => zet(z), { toets: String(i + 1) }))));
  }
  function zet(z) {
    const voor = armStand(plan, zetten).stand, hij = plan[zetten.length]; zetten.push(z); S.speel("vuist", { vol: 0.4 });
    const { stand, klaar: wint } = armStand(plan, zetten), t = `${naam} ${DEED[hij]}. ${stand > voor ? "Zijn arm zakt!" : stand < voor ? "Jouw arm zakt." : "Er beweegt niets."}`;
    if (!wint) return teken(t);
    const r = probeer("arm", { wie, zetten }); S.speel(wint === "jij" ? "winst" : "verlies", { vol: 0.5 });
    K.vul(uitlegregel(t), uitlegregel(wint === "jij" ? `Boem, op de ton. Jij wint!${r?.band ? ` ${naam} schudt zijn hand uit en lacht. Jullie band groeit.` : ""}` : `${naam} wint. Maar je weet nu wat zijn gezicht doet.`),
      menuknoppen(knop("Nog een keer", () => { plan = armPlan(save, wie); zetten = []; teken(); }, { toets: "2" }), knop("Klaar", () => K.sluit(), { hoofd: true, toets: "enter" })));
  }
  teken();
}
