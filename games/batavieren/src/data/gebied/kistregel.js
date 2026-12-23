// Wat je erbij krijgt op het eindscherm van een gevecht: het geld van je clan, een verdiende kist en een move die je
// leerde (en de knoppen erbij). r: wat verwerk() teruggaf (r.clan: spel/clan.js, r.kist: spel/buit.js, r.moves: spel/moves.js).
import { KISTEN } from "../kisten.js";
import { MAX_KISTEN } from "../../spel/buit.js";
import { ga } from "../../kern/schermen.js";
import { esc } from "../../kern/dom.js";
import { BRONNEN } from "../moves.js";
import { VAARDIGHEDEN } from "../../spel/vaardigheden.js";

const kistTekst = (r) => (!r?.kist ? "" : r.kist.vol ? ` · Geen kist: je hebt er al ${MAX_KISTEN}` : ` · +1 ${KISTEN[r.kist.id].naam}`);
const clanTekst = (r) => (r?.clan ? ` · +${r.clan.goud} van ${esc(r.clan.naam)}` : "");
const moveTekst = (r) => (r?.moves ?? []).map((id) => ` · NIEUWE ${VAARDIGHEDEN[id].school ? "SPREUK" : "MOVE"}: ${VAARDIGHEDEN[id].naam}. ${BRONNEN[id].les}`).join("");
export const erbijTekst = (r) => clanTekst(r) + kistTekst(r) + moveTekst(r);
export const kistKnop = (r, gebied) => (r?.kist ? ["🎁 Open je kist", () => ga("kisten", gebied)] : null);
export const moveKnop = (r, gebied) => (r?.moves ? ["⚔ Bekijk je moves", () => ga("moves", gebied, r.moves[0])] : null);
