// De epische en legendarische vondsten van alle gebieden: per gebied een set van acht, drie losse epische stukken en één
// legendarisch stuk. Je vindt ze alleen in kisten (data/kisten.js). Hoe je er een bij maakt: data/items/episch/bouw.js.
import { BEGIN } from "./episch/begin.js";
import { NOORD } from "./episch/noord.js";
import { OOST } from "./episch/oost.js";
import { ROME } from "./episch/rome.js";

const ALLE = [...BEGIN, ...NOORD, ...OOST, ...ROME];
export const EPISCH = ALLE.flatMap((V) => V.items);
export const SETS = Object.fromEntries(ALLE.map((V) => [V.set.id, V.set]));
export const legendeUit = (gebied) => EPISCH.find((it) => it.vondst === gebied && it.zeldzaam === "legendarisch");
