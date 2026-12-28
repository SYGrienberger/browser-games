// Details van je punten en je moves: wat elke stat je nu oplevert, met de mijlpalen, en wat elke move die je meeneemt kost en doet.
import { STATS, STAT_IDS, MIJLPALEN, puntenIn } from "../../spel/level.js";
import { aanpassingTekst } from "../../spel/kenmerken.js";
import { VAARDIGHEDEN } from "../../spel/vaardigheden.js";
import { gekozenMoves, moveStand, levelTekst, eisTekst } from "../../spel/moves.js";
import { stattabel, stattabellen } from "../onderdelen.js";

const tekst = (lijst) => lijst.map(aanpassingTekst).join(" · ");
export function puntenStats(save) {
  const rij = (id) => {
    const K = STATS[id], n = puntenIn(save, id), gehaald = MIJLPALEN.filter((m) => m <= n), straks = MIJLPALEN.find((m) => m > n);
    return [[`${K.naam}: ${n}`, n ? tekst(K.per(n)) : "nog geen punten", { uitleg: K.tekst }],
      ...gehaald.map((m) => [`★ ${m} gehaald`, tekst(K.mijlpalen[m])]), ...(n && straks ? [[`★ bij ${straks}`, tekst(K.mijlpalen[straks])]] : [])];
  };
  return stattabellen(stattabel("Je punten", STAT_IDS.flatMap(rij)), ...gekozenMoves(save).map((id) => {
    const V = VAARDIGHEDEN[id], T = moveStand(save, id);
    return stattabel(`Move: ${V.naam}`, [["Level", T.level], ["Tot het volgende level", T.van ? `nog ${T.van - T.nu} keer` : "hoogste level"], ["Door zijn level", levelTekst(T.level)], ["Kost", V.kost ? `${V.kost} uithouding` : "niets", { uitleg: "Zonder wat je punten en zijn level eraf halen" }], ["Vraagt", eisTekst(id)]]);
  }));
}
