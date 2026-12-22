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
// Een clanoorlog: met een vol bord, nog niet begonnen, en aan het zoeken (?…&vrede, &zoekt).
const ghost = (nr, naam, lv, o = {}) => ({ nr, naam, lv, titel: `level ${lv}`, speler: true, ch: {}, haar: { id: "vlecht", kleur: "#e8c060" }, baard: { id: "geen" }, uitrusting: { boven: { id: "tuniek", kleur: "#3a5fa8", trim: "#d8a83a" }, onder: { id: "broek", kleur: "#6e4622" }, wapen: { id: "framea" } }, stijl: null, beste: null, ...o });
const VOORBIJ = [["Wwwwww Reuzenwww", 41, 45, "verlies"], ["De Friezen", 9, 6, "winst"], ["Wolven", 4, 4, "gelijk"]].map(([naam, wij, zij, uitslag], i) => ({ id: i, t: 1e12 - (i + 1) * 9e7, tegen: { id: "", naam, wapen: { kleur: 5 + i, kleur2: 2, patroon: "ring" } }, wij, zij, uitslag }));
const VREDE = { doetMee: true, strijders: 6, zoekt: null, nu: null, buit: 1, vorige: VOORBIJ };
const OORLOG = { ...VREDE, buit: 0, nu: { id: 4, tegen: { id: "C3", naam: "Mmmmmmmm Wwwwwww", wapen: { kleur: 5, kleur2: 6, patroon: "half" } }, computer: false, van: 1e12 - 5 * UUR, tot: 1e12 + 18.6 * UUR, n: 5, ik: 2, over: 1, wij: { sterren: 8, deel: 0.64 }, zij: { sterren: 11, deel: 0.71 },
  ploeg: [ghost(1, "Wolfgang Wwwwww", 100, { over: 2, beste: { sterren: 3, deel: 1, door: "Udo" } }), ghost(2, "Test", 12, { over: 1 }), ghost(3, "Fenna", 9, { over: 0 })],
  vijanden: [ghost(1, "Mmmmmmm Wwwwwwww", 98, { stijl: "gebruikt vaak vaardigheden, slaat graag hard, mikt op het hoofd", beste: { sterren: 2, deel: 1, door: "Wolfgang Wwwwww" } }), ghost(2, "Udo", 14, { stijl: "verdedigt veel" }), ghost(3, "Gerda", 9, { beste: { sterren: 0, deel: 0.31, door: "Fenna" } })],
  log: [{ t: 1e12 - 6e5, wij: true, wie: "Wolfgang Wwwwww", doel: "Mmmmmmm Wwwwwwww", sterren: 2, deel: 1 }, { t: 1e12 - 6e6, wij: false, wie: "Udo", doel: "Wolfgang Wwwwww", sterren: 3, deel: 1 }] } };
const metOorlog = (oorlog) => ({ ...CLAN, clan: { ...CLAN.clan, oorlog } });
const kort = (id, naam, o = {}) => ({ id, naam, wapen, open: true, hal: 3, leden: 9, max: 14, ...o });
const GEEN_CLAN = { nu: 1e12, clan: null, uitgenodigd: [{ ...kort("C2", "De Rijnwachters", { wapen: { kleur: 0, kleur2: 4, patroon: "kruis" } }), door: "Wolfgang Wwwwww" }], gevraagd: [kort("C4", "Mmmmmmmm Wwwwwww")] };
const CLANS = { clans: [kort("C2", "De Rijnwachters"), kort("C3", "Wolven", { open: false, wapen: { kleur: 5, kleur2: 6, patroon: "half" } }), kort("C4", "Mmmmmmmm Wwwwwww", { open: false }), kort("C5", "Vol", { leden: 14 })] };
// Wat de schermen krijgen als ze de server iets vragen: [adres, antwoord, alleen op deze pagina?]. De rest krijgt "geen server".
export const ANTWOORDEN = [[/\/clans\?/, CLANS], [/\/clan$/, GEEN_CLAN, /zonder/], [/\/clan$/, metOorlog(VREDE), /vrede/], [/\/clan$/, metOorlog({ ...VREDE, buit: 0, zoekt: { klaar: 1e12 + 5e5 }, vorige: [] }), /zoekt/], [/\/clan$/, metOorlog(OORLOG)], [/ranglijst/, RANGLIJST], [/vrienden/, VRIENDEN], [/gesprek/, { nu: 1e12, berichten: praat }], [/meldingen/, { nu: 1e12, meldingen: [{ id: 1, t: 1e12, door: "Brecht", over: "Wolfgang Wwwwww", berichten: praat.slice(0, 3) }] }]];
