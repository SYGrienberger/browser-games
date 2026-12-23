// De iconen van de spreuken: Woud, Vuur en IJzer. Letters: ../../pixel.js; half: ./spiegel.js. In een gevecht vliegen,
// vallen en rennen ze groot door het beeld (schermen/gevecht/animaties/move/recepten.js).
import { half } from "./spiegel.js";

export const EEN = {
  // ---- Woud
  wolvenbeet: ["..K..K.....", ".KmKKmK....", ".KmmmmmK...", "KmmmRKmmKK.", "KmmmmmmmmmK", "KmMmmmmmKKK", "KmMMmKWKWK.", "KMMMMKrrrK.", ".KMMMMKWKWK", ".KMMMMMMMK.", "..KKKKKKK.."],
  berenklauw: [".W..W..W..W", "KWKKWKKWKKW", "KBKKBKKBKKB", "KBBBBBBBBBK", ".KBBKKKBBK.", ".KBKbbbKBK.", ".KBKbbbKBK.", ".KBBKKKBBK.", "..KBBBBBK..", "...KKKKK..."],
  uilenblik: half("KK....", "KBKKKK", "KBYYYB", "KYKKYO", "KYKKYO", "KBYYYO", ".KBBBO", ".KBwBw", ".KBBwB", "..KBBB", "...KKK"),
  hertensprong: half("G.G...", "GGG.G.", ".GGGG.", "...GKK", "KK.KBB", "KBKBBB", ".KBBBB", "..KKBB", "..KBBB", "..KPPP", "..KPKK", "...KKK"),
  zwijnenstorm: half("K.....", "KBKKKK", ".KBBBB", "KBBBBB", "KBRKBB", "KBBBBB", "WKBSSS", "WKBSKS", "WWKSSS", ".KKSSS", "...KKK"),
  doornhaag: half(".W...W", ".KW.KC", "W.KCCC", "KWCcCN", ".KCCCC", "WKCNCc", "KWCCCC", ".KCcCC", "..KKCC", "....KB", "....KB"),
  spinnenweb: half("W....W", ".W.WWW", "..WW.W", ".WW.WW", ".W.W.W", "WWWWWR", ".W.W.W", ".WW.WW", "..WW.W", ".W.WWW", "W....W"),
  bijenzwerm: ["...VV..VV..", "..VWWVVWWV.", "...VWWVWV..", "..KKYKYKKK.", ".KYKYKYKYYK", "KKYKYKYKYKK", ".KYKYKYKYYK", "..KKYKYKKK.", "...K..K....", "YK.....KY.."],
  eikenhuid: half("..KKKK", ".KCCNC", "KCNCCC", "KCCCCN", "KCCNCC", ".KKCCC", "..KKBB", "...KKB", "...KBB", "..KBBK", "..KBBB", ".KKBKB"),
  vossenlist: half("KK....", "KoK...", "KrooKK", "Kooooo", "KoKKoo", "Kooooo", ".Kwooo", ".Kwwoo", "..Kwww", "...KwK", "....KK"),
  // ---- Vuur
  vlammentong: ["KKK.....R..", "KrrKK..RoR.", "KKKrrKRoYoR", "..KKKRoYYoR", "RRooooYWYYo", "RoYYYYWWWYo", "RRooooYWYYo", "..KKKRoYYoR", "KKKrrKRoYoR", "KrrKK..RoR.", "KKK.....R.."],
  vuurregen: ["..R......R.", ".Ro..R..Ro.", ".oY.Ro..oY.", ".RYoRoY.RYo", "..R.oWY..R.", "R...RYR....", "oR...R..R..", "oY.R...RoR.", "RYRoR..oYo.", ".R.oYo.RYR.", "...RYR..R.."],
  gloeiendblad: ["........RoY", ".......RoWY", "......RoWYo", ".....RoWYoR", "....RoWYoR.", ".K.RoWYoR..", ".KKoWYoR...", "..KKYoR....", ".KBKKR.....", "KBK.KKK....", "KK........."],
  asregen: ["...KKKK....", ".KKmmmmKK..", "KmmMMmmmmK.", "KmMMmmmmmmK", "KmmmmmmmmmK", ".KKKKKKKKK.", "..o..m...o.", "m...o..m...", "..m....o..m", "o...m......", "...o...m.o."],
  vuurwals: ["R..R...R..R", "oR.oR.Ro.Ro", "oo.YoRoYRoo", "YoRYYoYYoYo", "WYoWYYWYoWY", "YWYYWWYYYWY", "KKKKKKKKKKK", "KrrrKrrrKrK", "KKKKKKKKKKK", "KrKrrrKrrrK", "KKKKKKKKKKK"],
  aanwakkeren: ["....KK.....", "...KOOK....", "..KBBBBK...", ".KBbbbbBK..", ".KbBBBBbK..", ".KBbbbbBK..", "..KBBBBK.Y.", "...KMMK.Yo.", "....KmKYoRR", ".....KoWYoR", "......RooR."],
  drakenhart: half(".KKK..", "KRRRK.", "KRoYRK", "KRoYoR", "KRRoYo", ".KRRoY", ".KrRRo", "..KrRR", "...KrR", "....Kr", ".....K"),
  meteoor: ["R..o.......", ".RoYo......", "oRoYYo.....", ".oYYWYoR...", "..oYWKKKK..", "...oKbOobK.", "...RKObbbK.", "....KboObK.", "....KbbbOK.", ".....KKKK.."],
  offervuur: half(".....R", "....Ro", "...RoY", "...oYW", "...RoY", "KKKKKK", "KMMMMR", "KKmmmr", ".KmmmR", ".KmKKm", "KKKKKK"),
  // ---- IJzer
  magneet: half("V..V..", "KKKK..", "KMMK..", "KKKK..", "KRRK..", "KRRK..", "KRRK..", "KRRRKK", ".KRRRR", "..KRRR", "...KKK"),
  roest: half("KKK...", "KOBKKK", "KBOBOB", "KOBKBO", ".KOBOB", ".KB.KB", ".KOBBO", "..KOBO", "..KBOB", "...KKK", "O..O.."),
  zwaardendans: half("M....W", "KM...M", ".KM..M", "..KM.M", "...KMM", "....KM", "..G.KM", "...GGG", "..KBKB", ".KB..B", ".K...K"),
  ijzerenmuur: ["KKKKKKKKKKK", "KRRKRRRKRRK", "KRGKRGRKGRK", "KGGKGGGKGGK", "KRGKRGRKGRK", "KRRKRRRKRRK", "KRRKRRRKRRK", "KKKKKKKKKKK", "KmKmKmKmKmK", "KKKKKKKKKKK"],
  speerregen: ["B..B..B..B.", "B..B..B..B.", "K..B..K..B.", "M..K..M..K.", "W..M..W..M.", "K..W..K..W.", "...K.....K.", "B...B..B...", "K...K..K...", "M...M..M...", "K...K..K..."],
  klok: half("....KK", "...KGG", "..KGGY", "..KGYG", "..KGGG", ".KGGGG", ".KGOGG", "KOOOOO", "KKKKKK", "....KB", "....KK"),
  smidshamer: [".KKKKKK....", ".KMMMmK.Y..", ".KMWMmKY...", ".KKKKKK..Y.", "...KB......", "...KB..Y...", "KKKKKKKKKKK", "KmmMMMMMmK.", ".KKmmmmKK..", "...KmmK....", "..KmmmmK...", "..KKKKKK..."],
  kettingen: ["KKK.....KKK", "KMmKK.KKmMK", ".KKMmKmMKK.", "...KMMMK...", ".KKKmGmKKK.", "KMmKGGGKmMK", ".KKKGKGKKK.", "...KGGGK...", ".KKMKKKMKK.", "KMmKK.KKmMK", "KKK.....KKK"],
  splinters: [".W...K...W.", "KMW..M..WMK", ".KM.KWK.MK.", "..K.KMK.K..", "K...YYY...K", "WMKYYWYYKMW", "K...YYY...K", "..K.KMK.K..", ".KM.KWK.MK.", "KMW..M..WMK", ".W...K...W."],
  legioensgeest: half(".RRRRR", "RRrRRR", "..KKKK", ".KGGGG", "KGGYGG", "KGKKKG", "KGKVKG", "KGKKKK", "KGGK.K", "KOGK..", ".KKK.."),
};
