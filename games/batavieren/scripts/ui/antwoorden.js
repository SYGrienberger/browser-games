// Wat de schermen tijdens `npm run ui` van de server krijgen (er draait er geen). Lange namen en volle lijsten, want
// daar gaat het mis.
// De ranglijst zonder server: met een lange naam, iemand online en een nul-stand.
const sp = (plek, naam, lv, o = {}) => ({ pid: `p${plek}`, plek, naam, lv, winst: 412, verlies: 97, t: 1e12, ch: {}, aan: {}, verf: {}, voortgang: { woud: 4, noviomagus: 4 }, ...o });
const RANGLIJST = { nu: 1e12, totaal: 3, online: 1, actief: 2, ik: null, spelers: [sp(1, "Wolfgang Wwwwww", 100, { online: true, duel: { w: 12, v: 8 } }), sp(2, "Brecht", 17, { t: 1e12 - 9e7 }), sp(3, "Al", 1, { winst: 0, verlies: 0 })] };
// Je vrienden zonder server: een verzoek, een lange naam die online is, en iemand die er niet is.
const VRIENDEN = { nu: 1e12, code: "K7QXWM", max: 50, verzoeken: [{ van: "p7", naam: "Mmmmmmm Wwwwwwww", lv: 34, t: 1e12 }], beheer: true, geblokkeerd: [{ pid: "p6", naam: "Wolfgang Wwwwww" }], gevraagd: [{ pid: "p8", naam: "Fenna" }, { pid: "p9", naam: "Wolfgang Wwwwww" }],
  vrienden: [sp(1, "Wolfgang Wwwwww", 100, { online: true, klaar: true, duel: { w: 12, v: 8 }, gesprek: { tekst: "Morgen om zeven uur een raid? Dan nemen we Brecht ook mee, die heeft een speer.", t: 1e12, mijn: false, nieuw: 12 } }), sp(2, "Brecht", 17, { t: 1e12 - 9e7, gesprek: { tekst: "Goed gevecht!", t: 1e12 - 9e7, mijn: true, nieuw: 0 } })] };
const praat = [[false, "Hoi!"], [true, "Hoi Wolfgang. Zin in een raid?"], [false, "Morgen om zeven uur? Dan nemen we Brecht ook mee, die heeft een speer en kan van ver raken."], [true, "Goed"], [false, "w".repeat(60)]].map(([mijn, tekst], id) => ({ id: id + 1, mijn, tekst, t: 1e12 + id * 6e4 }));
// Je clan zonder server: een volle, met iets in aanbouw, en iemand die geen clan heeft (?…&zonder).
const wapen = { kleur: 1, kleur2: 8, patroon: "zon" }, UUR = 3_600_000;
const lid = (s, rol, totaal, week, o = {}) => ({ ...s, rol, totaal, week, sinds: 1e12 - 4e9, mijn: false, ...o });
const CLAN = { nu: 1e12, clan: { id: "C1", naam: "Wwwwww Wolvenwww", wapen, open: false, hal: 5, max: 18, code: "WLF7QX", rol: "leider", kas: 12480, dorp: { hal: 5, handelspost: 4, oefenveld: 2, voorraad: 0 }, bouw: { wat: "voorraad", van: 1e12 - UUR, klaar: 1e12 + UUR / 2 }, gift: 40, kist: { n: 1, mag: false, gehad: false, tot: 1e12 + 60 * UUR },
  leden: [lid(sp(9, "Test", 12), "leider", 9400, 40, { mijn: true }), lid(sp(1, "Wolfgang Wwwwww", 100, { online: true }), "oudste", 123456, 5000), ...["Brecht", "Fenna", "Udo", "Hilde"].map((n, i) => lid(sp(i + 2, n, 17 - i, { t: 1e12 - 9e7 * i }), "lid", 800 - i * 200, i * 50))],
  verzoeken: [{ pid: "p7", naam: "Mmmmmmm Wwwwwwww", lv: 34, t: 1e12 }],
  log: ["Wolfgang Wwwwww gaf 5.000 sestertii", "Test begon aan de voorraadschuur (niveau 1)", "Het oefenveld is nu niveau 2", "Fenna is lid geworden", "Test begon de clan"].map((tekst, i) => ({ t: 1e12 - i * 5e7, tekst })) } };
const kort = (id, naam, o = {}) => ({ id, naam, wapen, open: true, hal: 3, leden: 9, max: 14, ...o });
const GEEN_CLAN = { nu: 1e12, clan: null, uitgenodigd: [{ ...kort("C2", "De Rijnwachters", { wapen: { kleur: 0, kleur2: 4, patroon: "kruis" } }), door: "Wolfgang Wwwwww" }], gevraagd: [kort("C4", "Mmmmmmmm Wwwwwww")] };
const CLANS = { clans: [kort("C2", "De Rijnwachters"), kort("C3", "Wolven", { open: false, wapen: { kleur: 5, kleur2: 6, patroon: "half" } }), kort("C4", "Mmmmmmmm Wwwwwww", { open: false }), kort("C5", "Vol", { leden: 14 })] };
// Wat de schermen krijgen als ze de server iets vragen: [adres, antwoord, alleen op deze pagina?]. De rest krijgt "geen server".
export const ANTWOORDEN = [[/\/clans\?/, CLANS], [/\/clan$/, GEEN_CLAN, /zonder/], [/\/clan$/, CLAN], [/ranglijst/, RANGLIJST], [/vrienden/, VRIENDEN], [/gesprek/, { nu: 1e12, berichten: praat }], [/meldingen/, { nu: 1e12, meldingen: [{ id: 1, t: 1e12, door: "Brecht", over: "Wolfgang Wwwwww", berichten: praat.slice(0, 3) }] }]];
