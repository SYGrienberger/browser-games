// De oefenpop van je kamp: trek hem pantser aan en sla erop los (data/modi/stropop.regels.js). Wat je hem
// aantrekt, blijft staan zolang het spel open is. bij(): de pop in het kamp verkleedt zich mee.
import { ga } from "../../kern/schermen.js";
import { stropopRegels, WAT } from "../../data/modi/stropop.regels.js";
import { bescherming, stuk } from "../../spel/regels/pantser.js";
import { knop, keuzes, kopje, uitlegregel, stattabel } from "../../ui/onderdelen.js";

const KOP = { pantser: "PANTSER", helm: "HELM", schild: "SCHILD" };
const aan = { pantser: "", helm: "", schild: "" };
export const popNu = (G) => stropopRegels(G, aan).tegen();

export function oefenpop(P, G, bij, boven = null) {
  const teken = () => oefenpop(P, G, bij, boven), b = bescherming(["pantser", "helm"].filter((s) => aan[s]).map((s) => stuk(aan[s])));
  P.kop("OEFENPOP");
  P.vul(boven?.(), uitlegregel("Een man van stro. Hij slaat nooit terug, en je leven blijft zoals het is. Trek hem iets aan en kijk wat jouw wapen ertegen doet."),
    knop("Sla erop los", () => ga("gevecht", G.id, { modus: "stropop", ...aan }), { hoofd: true, icoon: "vuist", klas: "vol", toets: "enter" }),
    ...Object.keys(WAT).flatMap((s) => [kopje(KOP[s]), keuzes(WAT[s], aan[s], (id) => { aan[s] = id; bij(); teken(); })]),
    stattabel("Wat hij tegenhoudt", [["Snijden", `${b.snij}%`], ["Doorboren", `${b.doorboor}%`], ["Stompen", `${b.stomp}%`], ["Schild", aan.schild ? "staat ervoor" : "geen"]]));
}
