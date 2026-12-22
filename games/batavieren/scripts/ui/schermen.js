// Alle schermen die `npm run ui` opent: naam → [adres (zie src/demo.js), toetsen of klikken
// om er te komen]. Een nieuw scherm of paneel? Zet het hier erbij.
// Een stap is een toets ("t"), een klik ("klik:.kn.aanval") of wachten op iets ("wacht:.detail"). gevecht: wacht tot je aan de beurt bent.
const KAMP = "?demo=4&kamp=noviomagus&level=12", LANG = "&naam=Wolfgang%20Wwwwww&goud=123456";
export const SCHERMEN = {
  galerij: ["?demo&galerij"],
  titel: [""],
  proloog: ["?demo&verhaal"],
  maker: [KAMP, "u"],
  kamp: [KAMP],
  "kamp-lang": [KAMP + LANG],
  "kamp-woud": ["?demo&woud=2&kamp=woud"],
  training: [KAMP, "t"],
  respec: [`${KAMP}&sterk`, "t", "klik:.stapknop:not(.plus):enabled"],
  missies: [KAMP, "b"],
  strijder: [`${KAMP}&romein${LANG}`, "j"],
  "strijder-uitrusting": [`${KAMP}&romein`, "j", "klik:.venster .tabs button:last-child"],
  menu: [KAMP, "Escape"],
  tas: [`${KAMP}&romein&kist${LANG}`, "i"],
  "tas-gekozen": [`${KAMP}&romein&kist`, "i", "ArrowRight"],
  kisten: [`${KAMP}&kisten`],
  "kist-open": [`${KAMP}&kisten`, "Enter", "wacht:.pauzekaart .detail"],
  smid: [`?demo=2&winkel=noviomagus:smid${LANG}`],
  "smid-gekozen": ["?demo=2&winkel=noviomagus:smid", "5", "ArrowRight"],
  // honderden spullen: blijven winkel en tas bruikbaar?
  "tas-vol": [`${KAMP}&sterk&veel${LANG}`, "i", "ArrowRight", "PageDown"],
  "smid-vol": [`?demo=2&winkel=noviomagus:smid&sterk&veel${LANG}`, "PageDown", "ArrowRight"],
  kleermaker: ["?demo=2&winkel=woud:kleermaker"],
  verf: ["?demo=2&winkel=woud:kleermaker", "klik:.railknoppen button:last-child"],
  kaart: ["?demo=2&kaart"],
  meer: ["?demo&meer"],
  ranglijst: ["?demo&ranglijst"],
  vrienden: ["?demo=4&vrienden"],
  "vrienden-erbij": ["?demo=4&vrienden=toevoegen"],
  gevecht: [`?demo=2&romein${LANG}`, "gevecht"],
  aanval: ["?demo=2&romein&monnik", "gevecht", "klik:.kn.aanval"],
  overig: ["?demo=2", "gevecht", "klik:.kn.meer"],
  woud: ["?demo&woud=1", "gevecht"],
  groep: ["?demo&missie=rovers", "gevecht"],
  "groep-aanval": ["?demo&missie=draak", "gevecht", "klik:.kn.aanval"],
  uitslag: ["?demo&galerij=uitslagpaneel"],
};
// De ranglijst zonder server: met een lange naam, iemand online en een nul-stand.
const sp = (plek, naam, lv, o = {}) => ({ pid: `p${plek}`, plek, naam, lv, winst: 412, verlies: 97, t: 1e12, ch: {}, aan: {}, verf: {}, voortgang: { woud: 4, noviomagus: 4 }, ...o });
export const RANGLIJST = { nu: 1e12, totaal: 3, online: 1, actief: 2, ik: null, spelers: [sp(1, "Wolfgang Wwwwww", 100, { online: true, duel: { w: 12, v: 8 } }), sp(2, "Brecht", 17, { t: 1e12 - 9e7 }), sp(3, "Al", 1, { winst: 0, verlies: 0 })] };
// Je vrienden zonder server: een verzoek, een lange naam die online is, en iemand die er niet is.
export const VRIENDEN = { nu: 1e12, code: "K7QXWM", max: 50, verzoeken: [{ van: "p7", naam: "Mmmmmmm Wwwwwwww", lv: 34, t: 1e12 }], gevraagd: [{ pid: "p8", naam: "Fenna" }, { pid: "p9", naam: "Wolfgang Wwwwww" }],
  vrienden: [sp(1, "Wolfgang Wwwwww", 100, { online: true, klaar: true, duel: { w: 12, v: 8 } }), sp(2, "Brecht", 17, { t: 1e12 - 9e7 })] };
