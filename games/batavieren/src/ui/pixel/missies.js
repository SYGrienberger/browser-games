// De iconen van missies en raids: elke missie en raid heeft er een voor zichzelf (veld `icoon` in data/missies.js en
// data/raids.js). Je ziet ze op de kaart, in de lijst ernaast en als je er bent. Letters en vorm: ui/pixel.js.
export const MISSIE_ICON = {
  // ---- missies
  dolken: ["KK......KK", "KMK....KMK", ".KMK..KMK.", "..KMKKMK..", "...KMMK...", "...KMMK...", ".K.KMMK.K.", "KGKMKKMKGK", ".KGK..KGK.", "KBKGKKGKBK", "KKK.KK.KKK"],
  draak: [".K......K...", "KYK....KYK..", ".KYKKKKYK...", "..KCCCCCK...", ".KCYKCCCCK..", ".KCCCCCCCCK.", "KCCCCCCCKCCK", "KKWKWKWCCKCK", "..KRRRRKCCCK", ".KCCCCCCCCK.", "..KKKKKKKK.."],
  toren: ["KK.KK.KK", "KmKKmKKm", "KmmmmmmK", ".KmmmmK.", ".KMKKmK.", ".KMKKmK.", ".KMmmmK.", ".KMmmmK.", ".KMKKmK.", "KMMKKmmK", "KKKKKKKK"],
  koe: ["KK.......KK", "KwK.KKK.KwK", ".KKKWWWKKK.", "KBKKWWWbKBK", ".KKWWWbbKK.", "..KKWWWKb..", "..KWWWWWK..", ".KSSSSSSSK.", ".KSKSSSKSK.", "..KSSSSSK..", "...KKKKK..."],
  lantaarn: ["...KKK...", "..K...K..", ".KKKKKKK.", "..KBBBK..", ".KKKKKKK.", ".KNNYNNK.", ".KNYWYNK.", ".KNYWYNK.", ".KNNYNNK.", ".KKKKKKK.", "..KBBBK.."],
  put: ["....KK....", "..KKRRKK..", "KKRRRRRRKK", "KKKKKKKKKK", ".KB.KK.BK.", ".KB.KP.BK.", ".KBKBBKBK.", "KKKKKKKKKK", "KMMmMMmMMK", "KmMMmMMmMK", ".KKKKKKKK."],
  zeehond: ["...KKKKK...", "..KmmmmmK..", ".KmmmmmmmK.", ".KmKmmmKmK.", ".KmmmmmmmK.", "KmMMMKMMMmK", "KmMKMMMKMmK", ".KmMMMMMmK.", "KKmmmmmmmKK", "KmmmmmmmmmK", "KKKKKKKKKKK"],
  flespost: ["......KKKK", ".....KBBKK", "....KKKKK.", "...KVVvK..", "..KVPPVvK.", ".KVPPRPvK.", "KVPPRPPvK.", "KVPRPPvK..", "KvVPPvK...", ".KvvvK....", "..KKK....."],
  houweel: [".KKKKKK...", "KMMMMMMK..", ".KKKKMMMK.", "....KBMMMK", "...KBKKMMK", "..KBK..KMK", ".KBK...KMK", "KBK....KMK", "KK......K."],
  aambeeld: ["....R..Y..", "..Y..R....", "KKKKKKKKKK", "KMMMMMMMmK", ".KKMMMMmK.", "...KMMmK..", "...KMMmK..", "..KMMMMmK.", ".KMMMMMMmK", ".KKKKKKKKK"],
  kroes: [".KKKKKKK..", "KWWwWWWWK.", "KWWWWwWWKK", "KKKKKKKKKBK", "KBBbBBbBK.K", "KBBbBBbBK.K", "KGGGGGGGK.K", "KBBbBBbBKBK", "KBBbBBbBKK.", "KKKKKKKKK.."],
  beer: [".KK.....KK.", "KBBK...KBBK", "KBbKKKKKbBK", ".KBBBBBBBK.", "KBBBBBBBBBK", "KBKBBBBBKBK", "KBBBwwwBBBK", "KBBwwKwwBBK", ".KBwKKKwBK.", "..KBwwwBK..", "...KKKKK..."],
  schip: [".....K......", "....KKRR....", "..KWWKWWWK..", "..KWRKRWWK..", "..KWWKWWWK..", "..KRRKRRRK..", "...KKKKKK...", "K....K.....K", "KKKKKKKKKKKK", "KBBBBBBBBBBK", ".KbGbGbGbbK.", "..KKKKKKKK.."],
  leeuw: ["..KKKKKKK..", ".KOBOBOBOK.", "KOOGGGGGOOK", "KBGGGGGGGBK", "KOGKGGGKGOK", "KBGGGGGGGBK", "KOGGWKWGGOK", "KBOGWWWGOBK", ".KOOGRGOOK.", "..KOBOBOK..", "...KKKKK..."],
  // ---- raids
  veenreus: ["..KK...KK..", ".KCNK.KCNK.", "KCNCCKCCCNK", "KCCCNCCNCCK", ".KKBCCCBKK.", "..KBBBBBK..", "..KYBBBYK..", "..KBBBBBK..", ".KBBKKKBBK.", "KBBKBBBKBBK", "KKK.KKK.KKK"],
  worm: ["....KKKKK..", "...KSSSSSK.", "..KSKSSKSSK", "..KSSSSSSSK", "..KRRRRRKSK", "..KWRWRWKSK", "...KKKKKSSK", ".KKK.KSSSK.", "KSSSKSsSK..", "KSsSSSsK...", ".KKKKKK...."],
  drakenoog: ["...KKKKKK...", ".KKrrrrrrKK.", "KrrRKKKKRrrK", "KrKYYKKYYKrK", "KKYYYKKYYYKK", "KYYYWKKYYYYK", "KKYYYKKYYYKK", "KrKYYKKYYKrK", "KrrRKKKKRrrK", ".KKrrrrrrKK.", "...KKKKKK..."],
  donder: ["...KKKK....", "..KMMMMKK..", ".KMWMMMMMK.", "KMMMMMMMMMK", "KmmmmmmmmmK", ".KKKKYYKKK.", "...KYYK....", "..KYYYKK...", "..KKYYYK...", "...KYYK....", "...KYK.....", "...KK......"],
};
