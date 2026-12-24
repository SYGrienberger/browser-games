// De eerste drie gebieden in het logboek. Hun scènes staan als code in data/gebied/{woud,noviomagus,castellum}.js; hier
// staan dezelfde regels in dezelfde volgorde. Verander je daar iets, dan ook hier.
//   { aankomst(save), na(save, n) }   na: wat er na je overwinning op tegenstander n gezegd wordt
import { PROLOOG, BOS, BAAS, WOUD, STAD, AANKOMST, PUBLIEKSMAN, STADEINDE } from "../verhaal.js";
import { LEGER, AANKOMST_LEGER as LA, GESTOLEN, DIEF, ODO, EED } from "../verhaal/castellum.js";
import { romein, dief } from "../makkers.js";
import { keuzeBij } from "../../spel/keuzes.js";
import { v, z, lijst, keuze } from "./regels.js";

// een regel die van een keuze afhangt: een oude save heeft die soms niet
const als = (wie, tekst) => (tekst ? lijst(wie, [tekst]) : []);
const gewoon = (save, gebied, T, wie, n) => [...lijst(wie, T.na), ...(keuzeBij(gebied, n) ? keuze(save, keuzeBij(gebied, n)) : [])];
// de man op de voorste rij: pas in Castellum hoor je dat hij Wulfric heet
const kentWulfric = (save) => (save.voortgang?.castellum ?? 0) > 1 || !!save.gezien?.["castellum:1"];

export const BEGIN = {
  woud: {
    proloog: () => [...[...PROLOOG.donker, ...PROLOOG.wakker, PROLOOG.spiegel, BOS.opstaan, BOS.kaleman, BOS.tuniek, BOS.sandalen].map(v), z("hrodulf", BOS.roep), v(BOS.vechten)],
    na: (save, n) => (n === 0 ? [v(BOS.vlucht), z("hrodulf", BOS.regel), v(BOS.lompen), ...keuze(save, "hrodulf"), v(BOS.kleren), v(BOS.kamp), v(BOS.dreiging)]
      : n < 3 ? gewoon(save, "woud", WOUD[n], ["", "ansgar", "lucius"][n], n)
      : [v(BAAS.val), z("gerulf", BAAS.gerulf), ...keuze(save, "gerulf"), v(BAAS.stil), v(BAAS.applaus), v(BAAS.ronselaar),
        ...als("crispus", BAAS.lucius[save.keuzes.lucius]), ...[BAAS.naam, BAAS.bod1, BAAS.bod2].map((t) => z("crispus", t))]),
  },
  noviomagus: {
    aankomst: () => [v(AANKOMST.poort), v(AANKOMST.markt), ...[AANKOMST.r1, AANKOMST.r2, AANKOMST.r3].map((t) => z("crispus", t)), v(AANKOMST.weg)],
    na: (save, n, nu) => (n === 0 ? [...gewoon(save, "noviomagus", STAD[0], "titus", 0), v(PUBLIEKSMAN.kijkt),
      kentWulfric(nu) ? z("wulfric", PUBLIEKSMAN.zegt) : { ...v(PUBLIEKSMAN.zegt), naam: "Een man op de voorste rij" }, v(PUBLIEKSMAN.weg)]
      : n < 3 ? gewoon(save, "noviomagus", STAD[n], ["", "gaius", "varro"][n], n)
      : [v(STADEINDE.val), v(STADEINDE.stil), z("ursus", STADEINDE.ursus), z("crispus", STADEINDE.ronselaar1), z("crispus", STADEINDE.ronselaar2), v(STADEINDE.varro),
        ...als("varro", STADEINDE.opVarro[save.keuzes.varro]), z("varro", STADEINDE.oproep), z("varro", STADEINDE.ijzer), v(STADEINDE.slot)]),
  },
  castellum: {
    aankomst: (save) => { const R = romein(save), D = dief(save); return [v(LA.poort), ...als("varro", LA.varro[save.keuzes.varro]), z("varro", LA.ijzer), v(LA.tent), z(R, LA.romein[R]), v(LA.ziet[D]), z(D, LA.germaan[D]), z("decimus", LA.decimus), v(LA.weg)]; },
    na: (save, n) => { const D = dief(save), K = save.keuzes; return [
      () => [...lijst("servius", LEGER[0].na), v(GESTOLEN.rek), z("decimus", GESTOLEN.decimus)],
      () => [...lijst("wulfric", LEGER[1].na), v(DIEF.nacht), v(DIEF.ziet[D]), z(D, DIEF.zegt[D]), v(DIEF.lamp), ...keuze(save, "dief")],
      () => [...lijst("decimus", LEGER[2].na), v(ODO.poort), v(ODO.ziet), z("odo", ODO.zegt), ...keuze(save, "odo")],
      () => [v(EED.val), z("rufus", EED.rufus), ...als("rufus", EED.odo[K.odo]), v(EED.varro), z("varro", EED.eed), v(EED.jij), z("decimus", EED.decimus), z("varro", EED.venen), ...als(null, EED.slot[K.dief])],
    ][n](); },
  },
};
