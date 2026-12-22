// De modules van het sociale deel bij elkaar (zonder Cloudflare, zodat scripts/check/vrienden.js ze los kan testen).
import { Mensen } from "./mensen.js";
import { Vrienden } from "./vrienden.js";
import { Oproepen } from "./oproepen.js";
import { Inbox } from "./inbox.js";
import { Toezicht } from "./toezicht.js";
import { Clans } from "./clans.js";
import { Clandorp } from "./clandorp.js";
import { Clanvragen } from "./clanvragen.js";
import { Clanchat } from "./clanchat.js";
import { Vechters } from "./vechters.js";
import { Clanoorlog } from "./clanoorlog.js";

const DELEN = { mensen: Mensen, vrienden: Vrienden, oproepen: Oproepen, inbox: Inbox, toezicht: Toezicht, clans: Clans, clandorp: Clandorp, clanvragen: Clanvragen, clanchat: Clanchat, vechters: Vechters, clanoorlog: Clanoorlog };

export function maakDelen(sql) {
  const delen = {};
  for (const [naam, Deel] of Object.entries(DELEN)) delen[naam] = new Deel(sql, delen);
  return delen;
}

// "Ik ben er": het spel vraagt dit om de paar seconden. Geeft alles waar je op kunt antwoorden.
// bekend: false = de server heeft je kaart nog niet (het spel slaat dan een keer op).
export function hier({ mensen, vrienden, oproepen, inbox, clanvragen, clanchat, clanoorlog }, pid) {
  mensen.hier(pid);
  return { bekend: !!mensen.kaart(pid), oproepen: oproepen.voor(pid), verzoeken: vrienden.verzoeken(pid), berichten: inbox.ongelezen(pid), clan: { ...clanvragen.wacht(pid), chat: clanchat.ongelezen(pid), oorlog: clanoorlog.wacht(pid) } };
}
