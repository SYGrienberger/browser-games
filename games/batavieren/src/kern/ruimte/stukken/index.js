// Alle losse 3D-dingen van het verhaal op naam (data/draaiboek/). Een nieuwe: een maker in een van deze bestanden.
import { NATUUR } from "./natuur.js";
import { VUUR } from "./vuur.js";
import { DIEREN } from "./dieren.js";
import { DINGEN } from "./dingen.js";
import { MENSEN3D } from "./mensen.js";

export const STUKKEN = { ...NATUUR, ...VUUR, ...DIEREN, ...DINGEN, ...MENSEN3D };
