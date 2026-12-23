// De iconen van de spreuken: Veen, Geesten, Storm en Winter. Zie een.js.
import { half } from "./spiegel.js";

export const TWEE = {
  // ---- Veen
  dwaallicht: half(".....N", "....NN", "...NNW", "..NNWW", ".NNWWW", ".NWKWW", ".NWKWW", ".NNWWW", "..NNNW", "...NNN", "N....N"),
  gifkus: half(".KK...", "KYKK..", "KKCKKK", ".KCCCC", "KCCNCC", "KCCCCC", "KCKKKK", "KNCRRR", ".KNNNN", "KCKNNN", "KKKKKK"),
  moerasdamp: ["...NN......", "..NCCN.NN..", ".NCNCCNCCN.", "NCCCNCCNCCN", "NCNCCCCCCCN", ".NNNNNNNNN.", "..C...C....", ".C.C.C.C.C.", "..C.C...C.C", "KKKKKKKKKKK", "KbcbbcbbcbK"],
  drijfzand: ["....K.K....", "...KSKSK...", "..KKSKSKK..", "..KSSSSSK..", "..KSSSSSK..", "...KSSSK...", "KKKKSSSKKKK", "KBBOKKKOBBK", "KOBBBOBBBOK", ".KBOBBBOBK.", "..KKKKKKK.."],
  bloedzuigers: ["..KKKK.....", ".KrRRrK....", "KrRKKRrK...", "KrK..KrK...", "KrrK.KrK...", ".KrrKKrK.KK", "..KrrrrKKrK", "...KKrrrrrK", ".....KKKRRK", "..R....KWWK", ".RR.....KK."],
  moerreus: [".KKKKKKKK..", "KBKBKBKBK..", "KBBBBBBBKK.", "KBKKKKKBBK.", "KBBBBBBBBK.", ".KBbBBbBK..", "..KBBbBK...", "..KbBBBKC..", ".CKBbBBK.C.", "C.KBBBbK.C.", "KKKKKKKKKKK"],
  ettering: [".KKKKKKKKK.", "KSSSSSSSSSK", "KSSSSSNrSSK", "KSSSSNrrNSK", "KSSSNrRrNSK", "KSSNrRrNSSK", "KSNrRrNSSSK", "KSNrrNSSSSK", "KSSrNSSNSSK", "KSSSSSSNSSK", ".KKKKKKKNK."],
  kikkerbad: ["...N..N....", ".N...N..N..", "..N.N..N...", ".KKKKKKKKK.", "KNNCNNNCNNK", ".KKKKKKKKK.", ".KmmmmmmmK.", "KmMmmmmmmmK", "KmmmmmmmmmK", ".KmmmmmmmK.", "..KKKKKKK..", ".KK.....KK."],
  // ---- Geesten
  schim: ["..V..V.....", ".VVKVV.V...", ".VVKVVKVV..", ".VVKVVKVV..", ".VVVVVVVV.V", "..VVVVVVVVV", "..VWWVVVVV.", "..VWVVVVV..", "...VVVVV...", "....VVV.V..", "...V.VV...."],
  huilebalk: half("..KKKK", ".KWWWW", "KWWWWW", "KWKKWW", "KWKKWW", "KWVWWW", "KWVWKK", "KWVWKK", "KWWWKK", ".KWWWK", "..KWWW", "...KKK"),
  bloedpact: ["....KMK....", "....KMK....", "....KMK....", "....KMK....", "..KKKMKKK..", "..KGGGGGK..", "....KBK....", "....KRK....", "...KRRRK...", "..KRRWRRK..", "..KrRRRrK..", "...KKKKK..."],
  spokenhond: ["KK.KK......", "KvKKvK.....", "KvvvvvK....", "KvvWKvvKKK.", "KvvvvvvvvVK", "KvvvvvvKKKK", "KvvvvKWKW..", "KVvvvvvvvK.", ".KVvvvKKK..", "..KVvVK....", "V..KK..V..."],
  dodendans: half(".M....", "KMK...", ".KMKKK", "..KPPP", ".KPPPP", ".KPKKP", ".KPKKP", ".KKPPK", "..KPKP", ".KMKKK", "KBK...", ".K...."),
  bloedbron: half(".....R", "....RR", "R..R.R", ".R...R", "KKKKKK", "KRRRRR", "KGRRRR", ".KGGYG", "..KGGG", "....KG", "...KGG", "..KKKK"),
  wraakgeest: ["...KKKK...K", "..KWWWWK.KM", ".KWWWWWWKMK", ".KWRWWRWMK.", ".KWWWWWWKG.", ".KWKKKWKGK.", ".KWWWWWWKB.", "KWWWWWWK.K.", "KWWWWWWK...", "KWKWWKWK...", ".K.KK.K...."],
  grafkou: ["...KKKKK...", "..KMMMMMK..", ".KMMMKMMMK.", ".KMKKKKKMK.", ".KMMMKMMMK.", ".KMmMKMMmK.", ".KMMMMMmMK.", "WKMMMmMMMKW", "PWKMMMMMKWP", "KPPKKKKKPPK", "KcCcCcCcCcK"],
  voorouders: ["..KKK.KKK..", ".KVVVKVVVK.", ".KKVKKKVKK.", ".KVVVKVVVK.", "..KVKKKVK..", "..KKWWWKK..", "...KWWWK...", "..KWKWKWK..", "..KWWWWWK..", "...KWKWK...", "....KKK...."],
  // ---- Storm
  vloed: ["......KKKK.", "....KKVVWWK", "...KVVVKKWW", "..KVvVK..KW", ".KVvVK....K", ".KvVVK.....", "KVvVvK...KK", "KvVvVvKKKVV", "KVvVvVvVvVv", "KvvVvvVvvVv", "KKKKKKKKKKK"],
  harpoen: ["KKK........", "KMMKK......", "KMMMK......", ".KMBKK.....", ".KKKBKM....", "...KMKBK...", "....K.KBK..", ".......KBKK", "...OO...KOK", "..O..OOOO.O", "...O......."],
  wervelwind: ["KKKKKKKKKKK", "KWVWWWVWWVK", ".KKKKKKKKK.", ".KVWWVWWK..", "..KKKKKKK..", "...KWVWWK..", "...KKKKK...", "....KVWK...", "....KKK....", ".....KVK...", "......K...."],
  zoutstorm: ["....KKK....", "...KWWWK...", "..KWWVWWK..", "..KWVWWVK..", "..KWWWWVK..", "...KWWVK...", "KKK.KKK.KKK", "KWWK..KWWWK", "KWVWKKWWVVK", ".KWVK.KWVK.", "..KK...KK.."],
  zeemansgeluk: half("....KK", "...KMK", "...KMK", "....KK", "..KKKM", "..KMMM", "..KKKM", "K...KM", "MK..KM", "MMK.KM", ".KMMMM", "..KKKK"),
  donderklap: half("..KKKK", ".KmmMM", "KmMMMM", "KmmmMM", ".KKKKK", "Y....Y", ".Y..YY", "YYY.YY", ".Y...Y", "Y...YY", "....Y."),
  wadworm: half("..KKKK", ".KSSSS", "KSWSWS", "KSrrrr", "KWrKKK", "KSrKKK", "KWrKKK", "KSrrrr", "KSWSWS", ".KSSSS", "..KKKK"),
  kettingbliksem: ["......KKKK.", ".....KYYK..", "KKK.KYYK...", "KMKKYYK.KKK", ".KMKYYYYKMK", "..KKKKYYKK.", "KMK..KYYMK.", "KKK.KYYKMMK", "...KYYK.KKK", "...KYK.....", "...KK......"],
  oogvandestorm: ["...vvvvv...", "..vVVVVVv..", ".vVv...vVv.", "vVv.KKK.vVv", "vV.KWWWK.Vv", "vV.KWKWK.Vv", "vV.KWWWK.Vv", "vVv.KKK.vVv", ".vVv.....v.", "..vVVVVv...", "...vvvv...."],
  // ---- Winter
  ijspegel: [".........KK", "........KWK", ".......KWVK", "......KWVK.", ".....KWVVK.", "....KWVVK..", "...KWVvK...", "..KWVvK....", ".KWVKK.....", ".KVK.......", "KK........."],
  sneeuwstorm: [".W...W...W.", "WWW.....WWW", ".W..WWW..W.", "....WVW....", ".V..WWW..V.", "VWV.....VWV", ".V...W...V.", "...WWVWW...", "W....W....W", "WW..WVW..WW", "W....W....W"],
  rotsblok: ["...KKKKK...", "..KMMmmmK..", ".KMMmmKmmK.", "KMMmmmmKmmK", "KMmmKmmmmmK", "KmmmmKKmmmK", "KmmmmmmKmmK", "KmKmmmmmmK.", ".KKmmmmKmK.", "..KmmmKKK..", "...KKKK...."],
  glasijs: ["....KKK....", "...KVKVK...", "..KVWKVVK..", ".KVWKKKVVK.", ".KVWWKVVVK.", ".KVWKKVvVK.", ".KVWWKKvVK.", ".KVWKVKvVK.", "..KVKVvVK..", "...KKvVK...", "....KKK...."],
  bronwater: [".....K.....", "....KWK....", "...KWWWK...", "..KWmWmWK..", ".KmmmmmmmK.", ".KmmVVVmmK.", "KmmKVWVKmmK", "KmmKVWVKmmK", "KKKKVWVKKKK", "KVVVWVWVVVK", ".KKKKKKKKK."],
  lawine: ["K..........", "WK...KKK...", "WWK.KWWWK..", "VWWKKWWVK..", "VVWWKKKK.KK", "mVVWWK..KWK", "mmVVWWK.KKK", "mmmVVWWKK..", "mmmmVVWWWKK", "mmmmmVVVWWW", "KKKKKKKKKKK"],
  steenhuid: half(".KKKKK", "KmmmMM", "KmMMmm", "KmKKKm", "KmWKmM", "KmmmmM", "KmmmMM", "KmKKKK", ".KWmmm", "..KmmM", "...KKK"),
  ijskooi: ["KKKKKKKKKKK", "KWVVVVVVVVK", "KVWVKKKVVVK", "KVVKSSSKVVK", "KVVKKSKKVVK", "KVVKSSSKVVK", "KVVVKKKVVVK", "KVVKRRRKVVK", "KVKRRRRRKVK", "KVVVVVVVVWK", "KKKKKKKKKKK"],
  noordenwind: ["..KKKK.....", ".KWWWWK....", "KWWWWWWK...", "KWKWWWWK.VV", "KWWWWWKK...", "KWSWWWWKVVV", "KWWWWWKK...", ".KWWWWK.VV.", ".KVWWK.....", "..KVVK.VVVV", "...KK......"],
};
