// Een set in beeld: hoeveel stukken je ervan draagt en wat elke stap geeft (spel/sets.js).
import { SETS, STAPPEN, telSets } from "../../spel/sets.js";
import { MODS } from "../../spel/mods.js";
import { aanpassingTekst } from "../../spel/kenmerken.js";
import { el } from "../../kern/dom.js";
import { balk, bonusregel } from "../onderdelen.js";

export const bonusTekst = (B) => [...(B.aanpassingen ?? []).map(aanpassingTekst), ...(B.mods ?? []).map((m) => `${MODS[m.id].naam}: ${MODS[m.id].tekst(m)}`)].join(" · ");
// aan: wat je draagt (save.aan). Een stap die je hebt, is groen; de rest grijs.
export function setBlok(id, aan, label = SETS[id].naam) {
  const S = SETS[id], n = telSets(aan)[id] ?? 0;
  return el("div", { className: "setblok" }, balk(label, n / 8, `${n}/8`, "Hoeveel stukken van deze set je draagt"),
    ...STAPPEN.map((k) => bonusregel(`${k} stuks · ${bonusTekst(S.bonus[k])}`, n >= k ? "kenmerk" : "sier")));
}
// Alle sets waar je iets van draagt.
export const gedragenSets = (aan) => Object.keys(telSets(aan)).map((id) => setBlok(id, aan));
