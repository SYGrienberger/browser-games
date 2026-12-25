// Het draaiboek: wat er in 3D gebeurt bij een zin van het verhaal (kern/ruimte/script.js speelt het af).
//
//   "stukje van de zin": [gebeurtenis, …]        het gebeurt zodra de verteller bij dat stukje is
//
// Een gebeurtenis heeft een of meer van:
//   ding   een los 3D-ding (kern/ruimte/stukken/), met o (zijn opties), x (pixels van het midden), z (meters naar voren),
//          bij (naast wie: "a", "b"), draai (graden), ms (hoe lang het "gebeurt"), id (twee keer hetzelfde ding: hetzelfde id)
//          staat: het staat er al vanaf het begin van de scène · stil: het staat er alleen · weg: daarna verdwijnt het
//          Staat er al een ding met dat id, dan gebeurt dát (zo gaan de lampjes uit die er al hingen).
//   op     iemand (wie, anders "b") komt op uit: struik, riet, boom, duin, rots, wrak, poort, rook, mist, grond, zand, water, lag
//   licht  hoe licht het is (1 = gewoon, 0.2 = bijna donker), met tint [r, g, b]     nevel  0..1, met kleur
//   weer   regen, as, sneeuw, bloemen, papier, blad, vonken, juich, spetters; duur in ms (0 = tot het eind van de scène)
//   schok  het beeld schudt    kantel  graden    kijk  [hoek, hoog] van de camera    geluid, vol, toon    wacht  ms later
//
// scripts/check/draaiboek.js kijkt of elk stukje zin nog ergens in het verhaal staat en of elk ding bestaat.
import { WOUD } from "./woud.js";
import { STAD } from "./stad.js";
import { NOORD } from "./noord.js";
import { DORP } from "./dorp.js";
import { ZUID } from "./zuid.js";
import { OVERRIJN } from "./overrijn.js";
import { VETERA } from "./vetera.js";
import { MISSIES } from "./missies.js";
import { ONDERWEG } from "./hinderlaag.js";
import { BAZEN } from "./bazen.js";

export const DRAAIBOEK = { ...WOUD, ...STAD, ...NOORD, ...DORP, ...ZUID, ...OVERRIJN, ...VETERA, ...MISSIES, ...ONDERWEG, ...BAZEN };
