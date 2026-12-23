// De school van Noviomagus: vuur, uit het kooltje van de draak. Een recept per spreuk: de velden staan boven bouw.js.
export const VUUR = {
  vlammentong: { naam: "Vlammentong", kort: "Vlam", eis: "metSieraad", treft: "allen", r: 3, d: "vuur", beeld: "straal vuur vooruit", leer: { n: 0 }, tekst: "Je blaast, en er komt geen adem uit maar een vlam." },
  vuurregen: { naam: "Vuurregen", eis: "metMantel", treft: "allen", r: 6, d: "vuur", na: ["brand:2"], af: 5, beeld: "regen vuur omhoog", leer: { n: 1 }, tekst: "De lucht kleurt rood en begint te druppelen." },
  gloeiendblad: { naam: "Gloeiend blad", kort: "Gloed", eis: "zwaard", r: 1, d: "vuur", dwars: 1, beeld: "zwaai vuur laden", leer: { n: 2 }, tekst: "Je zwaard wordt wit van de hitte. Pantser smelt als boter." },
  asregen: { naam: "Asregen", kort: "As", eis: "metMantel", treft: "allen", r: 4, d: "vuur", na: ["zwak"], beeld: "wolk as omhoog", leer: { vrij: 2 }, tekst: "Hete as in ogen en mouwen. Niemand slaat nog raak zoals hij wilde." },
  vuurwals: { naam: "Vuurwals", kort: "Vuurmuur", eis: "zwaarGepantserd", r: 4, d: "vuur", na: ["duw:2"], beeld: "golf vuur stamp", leer: { vrij: 5 }, tekst: "Een muur van vlammen rolt van je weg en neemt hem mee." },
  aanwakkeren: { naam: "Aanwakkeren", kort: "Blaasbalg", eis: "metSieraad", r: 5, d: "vuur", mits: ["brandt", 2], af: 3, beeld: "wervel vuur vooruit", leer: { vrij: 10 }, tekst: "Een zuchtje wind. Voor wie al brandt, is dat heel slecht nieuws." },
  drakenhart: { naam: "Drakenhart", kort: "Draak", eis: "lichtGekleed", treft: "zelf", zelf: ["lading:0.6", "sta:16"], af: 5, kost: 4, beeld: "gloed vuur borst", leer: { raid: "draak" }, tekst: "Het hart van Smeul klopt even met het jouwe mee." },
  meteoor: { naam: "Vallende ster", kort: "Vuurster", eis: "zonderHelm", r: 7, d: "vuur", kans: 0.62, na: ["suf:0.35"], kost: 24, af: 5, beeld: "val vuur omhoog", leer: { rol: 90 }, tekst: "Hij komt van heel hoog. Je hoopt dat hij goed gemikt heeft." },
  offervuur: { naam: "Offervuur", kort: "Offer", eis: "metSieraad", r: 4, d: "vuur", eerst: ["offer:0.06"], na: ["brand:3"], kost: 10, beeld: "bol bloedvuur laden", leer: { rol: 130 }, tekst: "Het vuur wil eerst iets van jou. Daarna is het niet te houden." },
};
