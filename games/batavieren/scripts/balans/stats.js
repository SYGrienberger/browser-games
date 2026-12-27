// De vergelijkstrijder verdeelt zijn level gelijk over deze stats. Spreukkunst doet niet mee: zonder spreuken zijn die
// punten weggegooid, en dan lijkt alle uitrusting sterker dan hij is. Wat spreukkunst waard is, meet hoofdstuk 12 (tover.js).
import { STAT_IDS } from "../../src/spel/level.js";
export const VECHTSTATS = STAT_IDS.filter((id) => id !== "spreukkunst");
