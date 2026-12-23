// De verhaallijnen van je makkers: drie missies elk, vanuit het kamp (schermen/kamp/makkers.js), in de modus "makker"
// (data/modi/makker.js). Hij vraagt je mee als hij je genoeg vertrouwt (NODIG), en hij vecht mee. Ze zijn zo zwaar als het
// gebied waar je kamp staat. Na de derde krijg je zijn aandenken: een klein voordeel, en je draagt er één tegelijk.
//   naam, aandenken { naam, tekst, icoon, doet, aanpassingen (spel/kenmerken.js) }
//   delen [{ naam, bg, tekst (hoe hij het vraagt), ploeg(nr) → vijanden, gasten?(nr) → wie er nog meer meevecht, intro, klaar }]
// Wat tussen aanhalingstekens staat, zegt hij zelf; de rest is voor de verteller. Puur: ook voor de server.
import { ROMEINSE_LIJNEN } from "./verhaallijnen/romeinen.js";
import { DECIMUS_LIJN } from "./verhaallijnen/decimus.js";
import { GERULF_LIJN } from "./verhaallijnen/gerulf.js";
import { GERMAANSE_LIJNEN } from "./verhaallijnen/germanen.js";
import { heeftVlag } from "../spel/vlaggen.js";
import { vuurStem } from "./gesprekken.js";

export const LIJNEN = { ...ROMEINSE_LIJNEN, ...DECIMUS_LIJN, ...GERULF_LIJN, ...GERMAANSE_LIJNEN };
export const NODIG = [3, 6, 9];                      // zo'n band vraagt elke missie
export const LIJN_VANAF = 4;                         // het eerste gebied waar je er een kunt doen (data/gebied/niveau.js)
export const makkerVlag = (id, deel) => `makker:${id}:${deel}`;
// hoeveel missies van hem je deed (0 tot 3): dat is ook het nummer van de volgende
export const gedaan = (save, id) => LIJNEN[id].delen.filter((_, i) => heeftVlag(save, makkerVlag(id, i))).length;
export const lijnRegels = () => Object.entries(LIJNEN).flatMap(([id, L]) => L.delen.flatMap((D) => [D.tekst, ...D.intro, ...D.klaar].map((tekst) => ({ stem: vuurStem(id, tekst), tekst }))));
