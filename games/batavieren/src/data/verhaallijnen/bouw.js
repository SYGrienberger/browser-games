// Vijanden en gasten voor de verhaallijnen van je makkers: iemand met een gezicht, en zo sterk als het gebied waar je kamp staat.
import { mens } from "../verkopers/mens.js";
import { vechter, makkerIn } from "../gebied/niveau.js";
import { TRAP } from "../spullen.js";

// boef(naam, titel, [huid, lengte, buik, schouders], [kapsel, kleur], baard, kleren, wapen, schild?) → (nr, maal, extra) => vijand
export const boef = (naam, titel, lijf, haar, baard, kleren, wapen, schild = null) => (nr, maal, extra = {}) => {
  const stof = TRAP[Math.min(nr, 9) - 1].stof, { look } = mens(naam, null, lijf, haar, baard, { schoenen: "laarzen", ...kleren });
  const { ch, haar: h, baard: b, ...uitrusting } = look;
  return { naam, titel, ch, haar: h, baard: b, uitrusting: { ...uitrusting, wapen: { id: wapen, stof }, ...(schild ? { schild: { id: schild, stof, patroon: "half", kleur: "#4a4a3a", kleur2: "#8a6a2a" } } : {}) }, ...vechter(nr, maal, { ...extra, ...(schild ? { schild } : {}) }) };
};
// iemand die met je meevecht (zelfde velden als boef, en hoe sterk)
export const gast = (maak) => (nr, maal) => { const G = maak(nr, 1); return { ...makkerIn({ ...G, stats: { charisma: 3, blok: G.stats.blok } }, nr, maal), uitrusting: G.uitrusting }; };
