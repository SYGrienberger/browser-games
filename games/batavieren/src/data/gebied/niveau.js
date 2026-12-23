// Hoe sterk de mensen van een gebied zijn (vanaf gebied 4). Eén rij per gebied, zodat het hele gebied in één
// keer zwaarder of lichter te maken is; vechter() maakt er de waarden van één tegenstander van.
// De rijen zijn afgesteld met scripts/afstellen.js; de grenzen staan in scripts/check/gebieden.js.
import { TRAP } from "../spullen.js";

// Weinig leven en harde klappen: zo duurt een gevecht laat in het spel niet langer dan aan het begin (zo'n 25 beurten).
// De kracht loopt hard op: hun wapen slaat altijd met dezelfde basis (modellen), dat van jou wordt per gebied beter.
//        leven, adem, kracht, behendigheid, pantser, beloning
const RIJ = {
  3: { hp: 118, sta: 70, kracht: 8, beh: 6, pantser: 1, beloning: 150 },
  4: { hp: 200, sta: 82, kracht: 19, beh: 12, pantser: 1, beloning: 215 },
  5: { hp: 214, sta: 90, kracht: 24, beh: 14, pantser: 2, beloning: 310 },
  6: { hp: 248, sta: 98, kracht: 32, beh: 17, pantser: 2, beloning: 450 },
  7: { hp: 278, sta: 106, kracht: 39, beh: 20, pantser: 3, beloning: 650 },
  8: { hp: 314, sta: 114, kracht: 46, beh: 23, pantser: 3, beloning: 940 },
  9: { hp: 369, sta: 122, kracht: 54, beh: 26, pantser: 4, beloning: 1360 },
  10: { hp: 417, sta: 130, kracht: 62, beh: 29, pantser: 4, beloning: 1980 },
};
const BLOK = { scutum: 0.3, rond: 0.45, geen: 0.75 };

export const niveau = (nr) => RIJ[nr];
// { stats, beloning } van iemand in gebied nr: maal × leven en beloning, en wat er bij zijn waarden op komt.
//   vechter(4, 1.1, { kracht: 1, schild: "rond", charisma: 2 })
export function vechter(nr, maal = 1, { kracht = 0, beh = 0, sta = 0, pantser = 0, schild = "geen", charisma = 3, loon = maal } = {}) {
  const N = RIJ[nr];
  return {
    stats: { hp: Math.round(N.hp * maal), sta: N.sta + sta, kracht: N.kracht + kracht, beh: N.beh + beh, pantser: N.pantser + pantser, charisma, blok: BLOK[schild] },
    beloning: Math.round((N.beloning * loon) / 5) * 5,
  };
}
// Een makker (data/makkers.js) zo sterk als gebied nr, met de spullen van die trap. Hij helpt; jij doet het zwaarste werk.
export function makkerIn(M, nr, maal = 0.75) {
  const N = RIJ[nr], stof = TRAP[Math.min(nr, 9) - 1].stof, U = M.uitrusting, nieuw = {};
  for (const [slot, x] of Object.entries(U)) nieuw[slot] = x?.stof === "ijzer" ? { ...x, stof } : x;
  return { ...M, uitrusting: nieuw, stats: { ...M.stats, hp: Math.round(N.hp * maal), sta: N.sta, kracht: Math.round(N.kracht * 0.7), beh: N.beh, pantser: N.pantser } };
}
