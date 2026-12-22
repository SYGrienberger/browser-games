// De regels (zonder beeld) van elke spelmodus; data/modi/index.js zet er het beeld overheen.
import { missieRegels } from "./missie.regels.js";
import { overlevenRegels } from "./overleven.regels.js";
import { raidRegels } from "./raid.regels.js";
import { hinderlaagRegels } from "./hinderlaag.regels.js";
import { stropopRegels } from "./stropop.regels.js";

export const MODUS_REGELS = { missie: missieRegels, overleven: overlevenRegels, raid: raidRegels, hinderlaag: hinderlaagRegels, stropop: stropopRegels };
