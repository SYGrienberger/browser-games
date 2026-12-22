// Wat je erbij krijgt op het eindscherm van een gevecht: het geld van je clan en een verdiende kist (en de knop om
// hem te openen). r: wat verwerk() teruggaf (r.clan: spel/clan.js, r.kist: spel/buit.js); zonder: niets.
import { KISTEN } from "../kisten.js";
import { MAX_KISTEN } from "../../spel/buit.js";
import { ga } from "../../kern/schermen.js";
import { esc } from "../../kern/dom.js";

const kistTekst = (r) => (!r?.kist ? "" : r.kist.vol ? ` · Geen kist: je hebt er al ${MAX_KISTEN}` : ` · +1 ${KISTEN[r.kist.id].naam}`);
const clanTekst = (r) => (r?.clan ? ` · +${r.clan.goud} van ${esc(r.clan.naam)}` : "");
export const erbijTekst = (r) => clanTekst(r) + kistTekst(r);
export const kistKnop = (r, gebied) => (r?.kist ? ["🎁 Open je kist", () => ga("kisten", gebied)] : null);
