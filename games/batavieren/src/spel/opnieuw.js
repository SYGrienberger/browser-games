// De handeling { soort: "opnieuw" }: het verhaal nog een keer, een ronde zwaarder (data/ronde.js). Je houdt je level, je spullen,
// je geld, je moves en je aandenkens; het verhaal, je keuzes, de missies en de band met je makkers beginnen opnieuw.
import { REGELS } from "../data/gevechten.js";
import { rondeVan } from "../data/ronde.js";
import { legeBand } from "./band.js";
import { beginTocht, inKamp } from "./tocht.js";
import { Nee } from "./nee.js";

export const kanOpnieuw = (save) => { try { return REGELS.vetera.klaar(save); } catch { return false; } };
export const OPNIEUW = {
  opnieuw(save) {
    if (!kanOpnieuw(save)) throw new Nee("Eerst het verhaal uit.");
    if (!inKamp(save)) throw new Nee("Dat kan alleen in een kamp.");
    const { nr, drank, knapzak = {}, buidel = {} } = save.tocht, B = save.band;
    save.ronde = rondeVan(save) + 1;
    for (const G of Object.values(REGELS)) save.voortgang[G.id] = G.begin ?? 0;
    save.keuzes = {}; save.vete = null;
    save.band = { ...legeBand(), aandenken: B.aandenken, draagt: B.draagt };
    for (const k of Object.keys(save.vlaggen)) if (/^(missie|makker):/.test(k)) delete save.vlaggen[k];
    if (save.overleven) save.overleven.run = null;
    save.moves.reiziger = null;
    save.tocht = { ...beginTocht(save.voortgang), nr, drank, knapzak, buidel };
    return { ronde: save.ronde };
  },
};
// Wat je van het verhaal al gezien had, is van de speler zelf (kern/): alles vergeten behalve de tips en de trucs.
export function vergeetVerhaal(save) { for (const k of Object.keys(save.gezien ?? {})) if (!/^(les|truc):/.test(k)) delete save.gezien[k]; }
