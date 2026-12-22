// Alle schermen die `npm run ui` opent: naam → [adres (zie src/demo.js), toetsen of klikken
// om er te komen]. Een nieuw scherm of paneel? Zet het hier erbij.
// Een stap is een toets ("t"), een klik ("klik:.kn.aanval") of wachten op iets ("wacht:.detail"). gevecht: wacht tot je aan de beurt bent.
const KAMP = "?demo=4&kamp=noviomagus&level=12", LANG = "&naam=Wolfgang%20Wwwwww&goud=123456";
export const SCHERMEN = {
  galerij: ["?demo&galerij"],
  titel: [""],
  proloog: ["?demo&verhaal"],
  maker: [KAMP, "u"],
  "maker-gezicht": [KAMP, "u", "klik:.maker .tabs button:nth-child(2)"],
  "maker-haar": [KAMP, "u", "klik:.maker .tabs button:nth-child(3)"],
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
  berichten: ["?demo=4&vrienden=berichten"],
  meldingen: ["?demo=4&vrienden=meldingen"],
  gesprek: ["?demo=4&gesprek=p1"],
  "gesprek-melden": ["?demo=4&gesprek=p1", "klik:.zpkop .knop"],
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
const RANGLIJST = { nu: 1e12, totaal: 3, online: 1, actief: 2, ik: null, spelers: [sp(1, "Wolfgang Wwwwww", 100, { online: true, duel: { w: 12, v: 8 } }), sp(2, "Brecht", 17, { t: 1e12 - 9e7 }), sp(3, "Al", 1, { winst: 0, verlies: 0 })] };
// Je vrienden zonder server: een verzoek, een lange naam die online is, en iemand die er niet is.
const VRIENDEN = { nu: 1e12, code: "K7QXWM", max: 50, verzoeken: [{ van: "p7", naam: "Mmmmmmm Wwwwwwww", lv: 34, t: 1e12 }], beheer: true, geblokkeerd: [{ pid: "p6", naam: "Wolfgang Wwwwww" }], gevraagd: [{ pid: "p8", naam: "Fenna" }, { pid: "p9", naam: "Wolfgang Wwwwww" }],
  vrienden: [sp(1, "Wolfgang Wwwwww", 100, { online: true, klaar: true, duel: { w: 12, v: 8 }, gesprek: { tekst: "Morgen om zeven uur een raid? Dan nemen we Brecht ook mee, die heeft een speer.", t: 1e12, mijn: false, nieuw: 12 } }), sp(2, "Brecht", 17, { t: 1e12 - 9e7, gesprek: { tekst: "Goed gevecht!", t: 1e12 - 9e7, mijn: true, nieuw: 0 } })] };
const praat = [[false, "Hoi!"], [true, "Hoi Wolfgang. Zin in een raid?"], [false, "Morgen om zeven uur? Dan nemen we Brecht ook mee, die heeft een speer en kan van ver raken."], [true, "Goed"], [false, "w".repeat(60)]].map(([mijn, tekst], id) => ({ id: id + 1, mijn, tekst, t: 1e12 + id * 6e4 }));
// Wat de schermen krijgen als ze de server iets vragen: [adres, antwoord]. De rest krijgt "geen server".
export const ANTWOORDEN = [[/ranglijst/, RANGLIJST], [/vrienden/, VRIENDEN], [/gesprek/, { nu: 1e12, berichten: praat }], [/meldingen/, { nu: 1e12, meldingen: [{ id: 1, t: 1e12, door: "Brecht", over: "Wolfgang Wwwwww", berichten: praat.slice(0, 3) }] }]];
