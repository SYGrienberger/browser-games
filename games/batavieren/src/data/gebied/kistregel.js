// Een verdiende kist op het eindscherm van een gevecht: het regeltje bij de beloning en de knop om hem te
// openen. r: wat verwerk() teruggaf (r.kist komt uit verdienKist, spel/buit.js); zonder kist: niets.
import { KISTEN } from "../kisten.js";
import { MAX_KISTEN } from "../../spel/buit.js";
import { ga } from "../../kern/schermen.js";

export const kistTekst = (r) => (!r?.kist ? "" : r.kist.vol ? ` · Geen kist: je hebt er al ${MAX_KISTEN}` : ` · +1 ${KISTEN[r.kist.id].naam}`);
export const kistKnop = (r, gebied) => (r?.kist ? ["🎁 Open je kist", () => ga("kisten", gebied)] : null);
