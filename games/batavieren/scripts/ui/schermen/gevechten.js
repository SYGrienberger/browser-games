// De gevechten uit de lijst van ../schermen.js.
import { KAMP, LANG } from "./adres.js";

export const GEVECHTEN = {
  gevecht: [`?demo=2&romein${LANG}`, "gevecht"],
  aanval: ["?demo=2&romein&moves=stormram,wervelschop,drukpunt", "gevecht", "klik:.kn.aanval"],
  schieten: ["?demo=2&sterk&afstand=woud-afstand-a", "gevecht", "d", "gevecht"],
  "schieten-aanval": ["?demo=2&sterk&afstand=woud-afstand-a", "gevecht", "d", "gevecht", "klik:.kn.aanval"],
  "schieten-woud": ["?demo&woud=1&moves=pijlenregen,handpalm&afstand=noviomagus-afstand-b", "gevecht"],
  "smid-bogen": ["?demo=2&winkel=noviomagus:smid", "4", "ArrowRight"],
  "tas-boog": [`${KAMP}&romein&kist&afstand=noviomagus-afstand-c&spullen`],
  speciaal: ["?demo=2&romein&moves=stormram,wervelschop,drukpunt", "gevecht", "klik:.kn.bijknop"],
  "speciaal-vol": ["?demo&ver=venen:4&moves=vuurbal,bloedhaal,wortelstrik,harpoen&afstand=noviomagus-afstand-b", "gevecht", "klik:.kn.bijknop"],
  woud: ["?demo&woud=1", "gevecht"],
  doorzien: ["?demo=2&pop&sterk", "gevecht", "e", "gevecht", "d", "gevecht", "2", "gevecht", "2", "gevecht", "wacht:.knop.doorzien:visible, .kn.aanval:visible"],
  groep: ["?demo&missie=rovers", "gevecht"],
  "groep-aanval": ["?demo&missie=draak", "gevecht", "klik:.kn.aanval"],
  "groep-baas": ["?demo&ver=venen:4", "gevecht"],
  // alles tegelijk: een ploeg, vier moves, een boog, dekken en een drankje; daarna staan ze op een kluitje
  // (na een zet geen raidbaas: zijn grote aanval gaat hooguit een twintigste seconde per beeld, en dat duurt zonder videokaart minuten)
  "groep-vol": ["?demo&ver=venen:4&moves=vuurbal,bloedhaal,wortelstrik,harpoen&afstand=noviomagus-afstand-b", "gevecht"],
  "groep-vol-dicht": ["?demo&ver=vetera:4&moves=vuurbal,bloedhaal,wortelstrik,harpoen&afstand=noviomagus-afstand-b", "gevecht", "e", "gevecht"],
  veld: ["?demo&ver=vetera:4", "gevecht", "e", "gevecht", "l", "wacht:.veldvak"],
  "veld-stand": ["?demo&ver=vetera:4", "gevecht", "e", "gevecht", "l", "wacht:.veldvak", "klik:.veldkop button:last-child"],
  "groep-calvus": ["?demo&ver=vetera:4", "gevecht"],
  "groep-leger": ["?demo=4&castellum=2&missie=zwaard&level=20", "gevecht"],
  "terrein-vuur": ["?demo&ver=dorp:2", "gevecht"],
  "terrein-rots": ["?demo&ver=hoogland:2", "gevecht", "klik:.terreinbord"],
  "terrein-mist": ["?demo&ver=rijn:1&level=60", "gevecht", "r", "gevecht", "r", "wacht:.mistsluier.dicht", "gevecht"],
  "terrein-uitleg": ["?demo&ver=vetera:1&tegen=1", "o", "o", "o", "o", "o", "o", "o", "o"],
};
