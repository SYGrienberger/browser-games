// De iconen van de moves (data/moves.js): elke move heeft er een voor zichzelf. Letters en vorm: ui/pixel.js.
import { EEN } from "./spreuken/een.js";
import { TWEE } from "./spreuken/twee.js";
import { DRIE } from "./spreuken/drie.js";

export const MOVE_ICON = {
  ...EEN, ...TWEE, ...DRIE,                  // de spreuken uit een recept (spreuken/)
  // ---- wapenkunsten
  speerdans: ["..KKKKK....", ".KVVVVVK.KK", "KVK...KKKMK", "KVK....KMKK", "KK....KBK..", ".....KBK...", "....KBK....", "..KKBK...KK", ".KMKK...KVK", "KMK.KKKKKVK", "KK..KVVVVK.", ".....KKKK.."],
  bloedhaal: ["KKK......KK", "KRRKK...KMK", ".KRRRK.KMK.", "..KKRRKMK..", "....KRMKK..", "...KKMKRRK.", "..KGMKKRRRK", ".KBKGK.KKRK", "KBK.K.KRKRK", "KK...KRRRKK", ".....KKKKK."],
  aardbeving: ["...KKKK....", "..KMMMMK...", "..KMWMMK...", "...KKKK....", "Y...KK...Y.", ".Y..KK..Y..", "KKKKKKKKKKK", "KBBKKBBBKBK", "KBKKBBKKKBK", "KBBKKBBKBBK", "KKKKKKKKKKK"],
  bijlworp: ["..VVV......", ".V...KKK...", "V...KMMMK..", "...KMMWMMK.", "...KMMMKMK.", "....KMKBKK.", ".....KBK..V", "....KBK..V.", "...KBK..V..", "..KBK.VV...", "..KK......."],
  // ---- krijgslisten
  schildstoot: ["..KKKK....Y", ".KRRRRK..Y.", "KRRRRRRK...", "KRRGGRRKYYY", "KRGGGGRK...", "KRGGGGRKYYY", "KRRGGRRK...", "KRRRRRRK...", ".KRRRRK..Y.", "..KKKK....Y"],
  stormram: ["........KK.", "M..KKKKKWK.", "..KmmmmKWWK", "M.KmMMmmKKK", ".KmMMMmKmmK", "MKmMMMMmmYK", ".KmmMMmmmmK", "M.KmmmmKKK.", "...KK.KK...", "M.KmK.KmK..", "..KK...KK.."],
  schaduw: ["....KKKK...", "...KvvvvK..", "..KvKKKKvK.", "..KvKRKRvK.", "..KvKKKKvK.", ".KvvvKKvvvK", "KvvvvvvvvvK", ".KKvvvvvKK.", "K..KvvvK..K", ".KK.KvK.KK.", ".....K....."],
  pijlenregen: ["R..R...R...", "BK.BK..BK..", ".B..B...B..", ".BK.BK..BK.", "..B..B...B.", "KKMKKMK.KKM", ".KMK.KMK.KM", "..K...K...K", "...........", "KKKKKKKKKKK", "KCcCcCcCcCK"],
  berserker: ["R..R...R..R", ".R.KKKKK.R.", "..KSSSSSK..", ".KKKSSSKKK.", ".KSRKSKRSK.", ".KSSSSSSSK.", "R.KSKKKSK.R", ".RKKWWWKKR.", "..KSKKKSK..", "...KSSSK...", "....KKK...."],
  // ---- spreuken
  winter: ["....KKK....", ".K..KVK..K.", "KVK.KVK.KVK", ".KVKKVKKVK.", "..KVVWVVK..", "KKKVWWWVKKK", "..KVVWVVK..", ".KVKKVKKVK.", "KVK.KVK.KVK", ".K..KVK..K.", "....KKK...."],
  raaf: [".......KKK.", "......KeRKK", ".....KeeKGG", "KK..KeeeKK.", "KeKKeeeeK..", ".KeeemeeK..", "..KemmeeK..", "KKKeeeeK...", "KeeKKKK....", ".KK.G.G....", "...GG.GG..."],
  blad: [".....KKKKK.", "...KKCCCCNK", "..KCCCCNNCK", ".KCCCCNCCCK", ".KCCCNCCCK.", "KCCCNCCCCK.", "KCCNCCCCK..", "KCNCCCCK...", ".KNCCKK....", "KNKKK......", "KK........."],
  wortel: ["..KK....KK.", ".KBK...KBK.", ".KBbK..KBK.", "..KBbK.KBbK", "..KBBKKBbK.", "...KBBBbK..", "KK..KBBK.KK", "KBKKBBbKKBK", ".KBBBKBBBK.", "..KKBKBKK..", "....KK....."],
  // ---- de open hand
  vuisten: [".KKKKK.....", "KSKSKSK....", "KSSSSSK....", "KsSSSsKKKK.", ".KsssKSKSKK", "..KKKSSSSSK", "Y...KsSSSsK", ".Y...KsssK.", "Y.Y...KKK..", ".Y.Y......."],
};
