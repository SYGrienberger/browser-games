// Spelmodus stropop zonder beeld: oefenen in je kamp. De pop slaat nooit terug, je leven blijft zoals het is
// en het levert niets op. n = { modus: "stropop", pantser, helm, schild }: wat je de pop aantrekt (look-ids
// uit WAT). Alleen in het spel zelf: de server deelt hem niet uit (mag: false).
import { stuk } from "../../spel/regels/pantser.js";

export const WAT = {
  pantser: [["", "Niets"], ["wambuis", "Wambuis"], ["leer", "Leer"], ["malien", "Maliën"], ["lorica", "Lorica"]],
  helm: [["", "Niets"], ["kap", "Kap"], ["brons", "Brons"], ["galea", "Galea"]],
  schild: [["", "Niets"], ["rond", "Rond"], ["scutum", "Scutum"]],
};
const BLOK = { scutum: 0.3, rond: 0.45 };
export const STROPOP_HP = 9999;

export function stropopRegels(G, n = {}) {
  const aan = Object.fromEntries(Object.keys(WAT).filter((s) => n[s] && WAT[s].some(([id]) => id === n[s])).map((s) => [s, { id: n[s] }]));
  const pop = {
    naam: "Stropop", titel: "Oefenpop", monster: "stropop", draagt: aan, brein: "pop", vaardigheden: [], beloning: 0,
    // zijn pantser gaat niet stuk (vast), zodat elke klap te vergelijken is
    stukken: ["pantser", "helm"].filter((s) => aan[s]).map((s) => ({ ...stuk(aan[s].id), vast: true, houdt: null, over: null })),
    stats: { hp: STROPOP_HP, sta: 100, kracht: 1, beh: 4, pantser: 0, charisma: 0, blok: BLOK[n.schild] ?? 0.75 },
  };
  return { tegen: () => pop, ploeg: () => ({ vijanden: [pop] }), baan: () => 9, mag: () => false, verwerk: () => ({}), opgeven: () => {} };
}
