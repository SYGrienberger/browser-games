// De iconen van de spreuken: Runen, Zon en Schaduw. Zie een.js.
import { half } from "./spiegel.js";

export const DRIE = {
  // ---- Runen
  runekracht: ["..KKKKKKK..", ".KmmmYmmmK.", ".KmmYYYmmK.", ".KmYmYmYmK.", ".KmmmYmmmK.", ".KmmmYmmmK.", ".KmmmYmmmK.", ".KmmmYmmmK.", ".KmmmmmmmK.", "..KKKKKKK.."],
  runevuur: [".KKKKK.....", "KmqmmqK....", "KmmqqmK....", "KmmqqmKKKK.", "KmqmmqKMMMK", ".KKKKKMqMMK", ".....KMqqMK", ".....KMqMqK", ".....KMqqMK", ".....KMMMMK", "......KKKK."],
  wodansspeer: ["KKKKK......", "KYYGK......", "KYWYGK.....", "KGYWYK.....", "KKGYKGK....", ".qKKGKBK.q.", "..q.KBKBKq.", "....qKBKBK.", ".q....KBKBK", "....q..KBKK", "........KK."],
  galgenstrop: ["KKKKKKKKK..", "KBBBBBBBK..", "KBKKKKOK...", "KBKB..O....", "KBBK..O....", "KBK..KOK...", "KBK.KOKOK..", "KBK.KO.OK..", "KBK.KO.OK..", "KBK..KOK...", "KKK........"],
  mededrank: ["...WWWW....", "..WWWWWWK..", "..KYYYYWWK.", "..KGGGGYK..", "..KBBBBBK..", "..KBBBbK...", ".KBBbBK....", "KBBBKK.....", "KBbK.......", "KGK........", ".K........."],
  achtbenig: ["........KK.", ".......KMMK", "..KKKKKMKMK", ".KMMMMMMMMK", "KKMMMMMMKKK", "KKMMMMMK...", ".KMKMKMK...", ".MKMKMKMK..", ".MKMKMKMK..", "K.K.K.K.K.."],
  drakenbloed: ["KK.KK......", "KcKcK......", "KccccKKK...", "KcYKcccCKK.", "KccccccccCK", "KccccKKKKKK", "KcccKW.WN..", "KcccccKKNN.", ".KccccccKNN", "..KccccK.N.", "...KKKK...."],
  bessengang: ["..q..q..q..", ".qW.qW.qW..", "qW.qW.qW.q.", "W.qW.qW.qW.", ".qW.qW.qW.q", "qW.qW.qW.qW", "W.qW.qW.qW.", ".qW.qW.qW..", "qW.qW.qW...", "W..W..W...."],
  runeketen: [".KKK...KKK.", "KqqqKKKqqqK", "KqKqqpqqKqK", "KqqqKKKqqqK", ".KpK...KpK.", ".KpK...KpK.", ".KpK...KpK.", "KqqqKKKqqqK", "KqKqqpqqKqK", "KqqqKKKqqqK", ".KKK...KKK."],
  // ---- Zon
  zonnestraal: half(".....Y", ".Y...Y", "..YKKK", "..KGYY", "..KYWW", "YYKYWW", "..KYWW", "..KGYY", "..YKKK", ".Y...Y", ".....Y"),
  jupiter: ["K........K.", "YK......KY.", ".YK....KY..", "..YKKKKY...", ".KKSSSSKK..", "KSKSKSKSK..", "KSSSSSSSK..", ".KSSSSSK...", "..YKKKY....", ".YK...KY...", "YK.....KY.."],
  mars: ["......KKKKK", "......KRRRK", ".......KRRK", "..KKKKKRKRK", ".KRRRRRK.KK", "KRRKKKRRK..", "KRK...KRK..", "KRK...KRK..", "KRRKKKRRK..", ".KRRRRRK...", "..KKKKK...."],
  arend: half("KK....", "KBK.KK", "KBBKWW", "KbBBKW", "KbBBBG", ".KbBBB", ".KbbBB", "..KbBB", "...KBB", "...GKB", "..G.KK"),
  zegel: ["KKKKKKKKK..", "KPPPPPPPK..", "KPKKKKKPK..", "KPPPPPPPK..", "KPKKKKPPK..", "KPPPPKKKKK.", "KPKKKRRRRRK", "KPPPKRRGRRK", "KKKKKRGGGRK", "....KRRGRRK", ".....KKKKK."],
  venus: ["..KK...KK..", ".KRRK.KRRK.", "KRRRRKRRRRK", "KRWRRRRRWRK", "KKKKKKKKKKK", "KRRRRRRRRRK", ".KRRRRRRRK.", "..KKRRRKK..", "....KKK....", ".S.......S.", "SSS.....SSS"],
  sterrenregen: [".......Y...", "......YWY..", "....YYWWWYY", ".....YWWWY.", "..Y..YWYWY.", ".YWYoY...Y.", "YWWWY......", ".YWYo...Y..", "Y.oY...YWY.", ".o....oYWY.", "o....o..Y.."],
  spiegel: ["...KKKKK...", ".KKMMWWMKK.", ".KMMWWMMMK.", "KMMWWMMMWMK", "KMWWMMMWWMK", "KMWMMMWWMMK", "KMMMMWWMMMK", ".KMMWWMMMK.", ".KKMMMMMKK.", "...KKKKK...", "Y..Y.Y.Y..Y"],
  morgenrood: half(".....Y", ".Y...Y", "..Y..Y", "Y...KK", "..KKoo", ".KooYY", "KooYYW", "KKKKKK", ".RRRRR", "...RRR", "....RR"),
  vulkaan: ["...R.oR....", "..oYR.oY...", "...oYoR....", "....YWo....", "...KRYRK...", "..KbRoRbK..", "..KbbRRbK..", ".KbbbRbbbK.", "KbbbbRRbbbK", "KbbbbbRbbbK", "KKKKKKKKKKK"],
  // ---- Schaduw
  nachtmes: ["KK.........", "KqK........", "KpqK.......", ".KpqK...W..", "..KpqK.....", "W..KpqK.K..", "....KpqKGK.", ".....KKGK..", "...W.KGKBK.", ".....K..KBK", ".........KK"],
  schaduwbeeld: [".KKK.......", "KpppK.qqq..", "KpppKqq.qq.", ".KpK..qqq..", "KKpKKqqqqq.", "KpppppKq.qq", "KpppppK.qqq", "KKpppKK.qq.", ".KpKpK.qqq.", ".KpKpK.q.q.", ".KKKKK.q.q."],
  noodlot: ["M.......M..", "KM.....MK..", ".KM...MK...", "..KM.MK....", "...KMK.....", "...KGK..RRR", "..KKKKKR...", ".KRKRKRK...", "KRK..KRK...", "KRK..KRK...", ".K....K...."],
  tempelvloek: half(".....K", "....Kp", "...Kpp", "...KpK", "..KpKW", ".KpKWR", ".KppKW", "KppppK", "Kppppp", "KKKKKK"),
  zwartgat: ["...qqqq....", ".qqp..pqq..", "qp..KK..pq.", "q.pKKKKp.q.", "q.KKKKKK.pq", "qp.KKKKK..q", "q..KKKKp.q.", ".q..pKp.pq.", "..qp...qq..", "...qqqq....", ".........q."],
  slangenbeet: ["...KKKK....", "..KppppK...", ".KpYKppK...", ".KppppppK..", "RRKKKpppK..", "R...KppK...", "..KKppK....", ".KpppK...K.", "KppKKKKKKpK", "KpppppppppK", ".KKKKKKKKK."],
  ommekeer: ["...KKKK..K.", "..KqqqqKKqK", ".KqqKKqqqqK", ".KqK..KqqqK", "KqqK.KqqqqK", "KqK..KKKKKK", "KqqK....KK.", ".KqK...KqK.", ".KqqKKKqqK.", "..KqqqqqK..", "...KKKKK..."],
  godenhamer: [".KKKKKKKKK.", "KGYYGGGGGOK", "KGYKGGGKGOK", "KGGGGKGGGOK", "KGGKGGGKGOK", ".KKKKKKKKK.", "....KBK....", "....KBK....", "....KBK....", "....KRK....", "....KKK...."],
  tijdzand: half("KKKKKK", ".KBBBB", ".KWYYY", ".KWYYY", "..KWYY", "...KWY", "..KW.Y", ".KW..Y", ".KWYYY", ".KBBBB", "KKKKKK"),
  laatstewoord: [".KKKKKKKKK.", "KWWWWWWWWWK", "KWWpppppWWK", "KWpppppppWK", "KWpWWpWWpWK", "KWpppppppWK", "KWWpWpWpWWK", "KWWWWWWWWWK", ".KKKKKWWKK.", ".....KWK...", "......K...."],
};
