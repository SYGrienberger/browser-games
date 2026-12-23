// De school van Noviomagus: vuur, uit het kooltje van de draak. Een recept per spreuk: de velden staan boven bouw.js.
export const VUUR = {
  vlammentong: { naam: "Vlammentong", kort: "Vlam", eis: "metSieraad", treft: "allen", r: 3, d: "vuur", beeld: "straal vuur vooruit", tekst: "Je blaast, en er komt geen adem uit maar een vlam." },
  vuurregen: { naam: "Vuurregen", eis: "metMantel", treft: "allen", r: 6, d: "vuur", na: ["brand:2"], af: 5, beeld: "regen vuur omhoog", tekst: "De lucht kleurt rood en begint te druppelen." },
  gloeiendblad: { naam: "Gloeiend blad", kort: "Gloed", eis: "zwaard", r: 1, d: "vuur", dwars: 1, beeld: "zwaai vuur laden", tekst: "Je zwaard wordt wit van de hitte. Pantser smelt als boter." },
  asregen: { naam: "Asregen", kort: "As", eis: "metMantel", treft: "allen", r: 4, d: "vuur", na: ["zwak"], beeld: "wolk as omhoog", tekst: "Hete as in ogen en mouwen. Niemand slaat nog raak zoals hij wilde." },
  vuurwals: { naam: "Vuurwals", kort: "Vuurmuur", eis: "zwaarGepantserd", r: 4, d: "vuur", na: ["duw:2"], beeld: "golf vuur stamp", tekst: "Een muur van vlammen rolt van je weg en neemt hem mee." },
  aanwakkeren: { naam: "Aanwakkeren", kort: "Blaasbalg", eis: "metSieraad", r: 5, d: "vuur", mits: ["brandt", 2], af: 3, beeld: "wervel vuur vooruit", tekst: "Een zuchtje wind. Voor wie al brandt, is dat heel slecht nieuws." },
  drakenhart: { naam: "Drakenhart", kort: "Draak", eis: "lichtGekleed", treft: "zelf", zelf: ["lading:0.6", "sta:13"], af: 5, kost: 4, beeld: "gloed vuur borst", tekst: "Het hart van Smeul klopt even met het jouwe mee." },
  meteoor: { naam: "Vallende ster", kort: "Vuurster", eis: "zonderHelm", r: 7, d: "vuur", kans: 0.62, na: ["suf:0.35"], kost: 24, af: 5, beeld: "val vuur omhoog", tekst: "Hij komt van heel hoog. Je hoopt dat hij goed gemikt heeft." },
  offervuur: { naam: "Offervuur", kort: "Offer", eis: "metSieraad", r: 4, d: "vuur", eerst: ["offer:0.06"], na: ["brand:3"], kost: 10, beeld: "bol bloedvuur laden", tekst: "Het vuur wil eerst iets van jou. Daarna is het niet te houden." },
};
