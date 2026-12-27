// Je level: één getal voor je hele strijder (1 tot 100), dat ook op de ranglijst staat. Elk level
// geeft een punt; met punten maak je zelf een keuze uit de STATS (aanval, kracht, leven …).
//
//   save.ervaring = 1234            alle ervaring (xp) samen; het level volgt eruit (levelVan)
//   save.punten = { kracht: 3, … }  waar je punten op staan (hoogstens MAX_PUNTEN per stat)
//   save.soul = { n, t }            Soulpoints: n op tijdstip t; daarna komt er vanzelf bij
//
// Hoeveel xp een gevecht geeft (en dus het tempo per gebied) staat in data/ervaring.js.
// Punten verdelen is een handeling (spel/handelingen.js: verdeel), dus de server controleert het:
//   - erbij zetten is gratis;
//   - ergens punten weghalen is een respec en kost RESPEC Soulpoints. Je kunt dan alles opnieuw
//     verdelen. Uitrusting waar je de punten niet meer voor hebt, gaat uit.
//
//   STATS[id] = { naam, icoon, groep, tekst, per(n) → [aanpassingen bij n punten],
//                 mijlpalen: { 5: [aanpassingen], 10: … } }     (aanpassingen: spel/kenmerken.js)
// Een nieuwe stat = een regel in STATS; de training, de server en de gevechten volgen vanzelf.
// Uitrusting kan een EIS hebben (ITEMS: eis: { pantserdracht: 3 }): zoveel punten in die stat.

export const MAX_LEVEL = 100, MAX_PUNTEN = 25;
export const MIJLPALEN = [5, 10, 15, 20, 25];
const r3 = (x) => Math.round(x * 1000) / 1000;

export const GROEPEN = { strijd: "Strijd", lijf: "Lijf en adem", kunst: "Kunsten" };
export const STATS = {
  aanval: { naam: "Aanval", icoon: "zwaard", groep: "strijd", tekst: "Vaker raak.",
    per: (n) => [{ kenmerk: "aanval", kans: r3(n * 0.01) }],
    mijlpalen: { 5: [{ kenmerk: "snel", schade: 1.08 }], 10: [{ kenmerk: "zwaar", kans: 0.05 }], 15: [{ kenmerk: "aanval", schade: 1.04 }], 20: [{ kenmerk: "snel", kost: 0.85 }], 25: [{ kenmerk: "aanval", schade: 1.08 }] } },
  kracht: { naam: "Kracht", icoon: "vuist", groep: "strijd", tekst: "Harder slaan.",
    per: (n) => [{ stat: "kracht", plus: n }],
    mijlpalen: { 5: [{ kenmerk: "zwaar", schade: 1.05 }], 10: [{ kenmerk: "zwaar", kost: 0.9 }], 15: [{ kenmerk: "zwaar", schade: 1.06 }], 20: [{ kenmerk: "aanval", kost: 0.95 }], 25: [{ stat: "kracht", plus: 4 }] } },
  verdediging: { naam: "Verdediging", icoon: "schild", groep: "strijd", tekst: "Er komt minder door als je blokt.",
    per: (n) => [{ stat: "blok", plus: -r3(n * 0.01) }],
    mijlpalen: { 5: [{ stat: "pantser", plus: 1 }], 10: [{ kenmerk: "verdedig", kost: 0.7 }], 15: [{ stat: "pantser", plus: 1 }], 20: [{ stat: "blok", plus: -0.05 }], 25: [{ stat: "pantser", plus: 2 }] } },
  gezondheid: { naam: "Gezondheid", icoon: "hart", groep: "lijf", tekst: "Meer leven.",
    per: (n) => [{ stat: "hp", plus: 8 * n }],
    mijlpalen: { 5: [{ stat: "hp", plus: 8 }], 10: [{ stat: "hp", maal: 1.04 }], 15: [{ stat: "hp", plus: 16 }], 20: [{ stat: "hp", plus: 16 }], 25: [{ stat: "hp", maal: 1.06 }] } },
  behendigheid: { naam: "Behendigheid", icoon: "bliksem", groep: "lijf", tekst: "Vaker raak en minder vaak geraakt.",
    per: (n) => [{ stat: "beh", plus: n }],
    mijlpalen: { 5: [{ kenmerk: "lopen", kost: 0.8 }], 10: [{ kenmerk: "snel", kans: 0.03 }], 15: [{ kenmerk: "lopen", kost: 0.8 }], 20: [{ stat: "beh", plus: 2 }], 25: [{ stat: "beh", plus: 3 }] } },
  uithouding: { naam: "Uithouding", icoon: "ren", groep: "lijf", tekst: "Langer volhouden, en goedkoper rennen.",
    per: (n) => [{ stat: "sta", plus: 5 * n }, { kenmerk: "ren", kost: r3(1 - n * 0.01) }],
    mijlpalen: { 5: [{ kenmerk: "ren", kost: 0.92 }], 10: [{ stat: "sta", plus: 10 }], 15: [{ kenmerk: "vaardigheid", kost: 0.92 }], 20: [{ stat: "sta", plus: 15 }], 25: [{ kenmerk: "aanval", kost: 0.93 }] } },
  pantserdracht: { naam: "Pantserdracht", icoon: "pantser", groep: "lijf", tekst: "Je pantser gaat langer mee en hindert minder.",
    per: (n) => [{ stat: "slijt", maal: r3(1 - n * 0.02) }, { kenmerk: "ren", kost: r3(1 - n * 0.01), als: "zwaarGepantserd" }],
    mijlpalen: { 5: [{ stat: "beh", plus: 1, als: "zwaarGepantserd" }], 10: [{ stat: "pantser", plus: 1, als: "zwaarGepantserd" }], 15: [{ kenmerk: "ren", kost: 0.9, als: "zwaarGepantserd" }], 20: [{ stat: "pantser", plus: 1, als: "zwaarGepantserd" }], 25: [{ stat: "hp", plus: 30, als: "zwaarGepantserd" }] } },
  wapenkunst: { naam: "Wapenkunst", icoon: "ster", groep: "kunst", tekst: "De speciale aanval van je wapen wordt sterker en goedkoper.",
    per: (n) => [{ kenmerk: "vaardigheid", schade: r3(1 + n * 0.02) }, { kenmerk: "vaardigheid", kost: r3(1 - n * 0.01) }],
    mijlpalen: { 5: [{ kenmerk: "vaardigheid", kans: 0.04 }], 10: [{ kenmerk: "vaardigheid", kost: 0.9 }], 15: [{ kenmerk: "vaardigheid", schade: 1.06 }], 20: [{ kenmerk: "vaardigheid", kans: 0.04 }], 25: [{ kenmerk: "vaardigheid", kost: 0.85 }] } },
  vechtkunst: { naam: "Vechtkunst", icoon: "voet", groep: "kunst", tekst: "Schoppen, blote handen en moves worden sterker.",
    per: (n) => [{ kenmerk: "schop", schade: r3(1 + n * 0.03) }, { kenmerk: "martiaal", schade: r3(1 + n * 0.02) }, { kenmerk: "aanval", schade: r3(1 + n * 0.02), als: "zonderWapen" }],
    mijlpalen: { 5: [{ kenmerk: "schop", kans: 0.05 }], 10: [{ kenmerk: "martiaal", kost: 0.9 }], 15: [{ kenmerk: "schop", schade: 1.15 }], 20: [{ kenmerk: "schop", kost: 0.8 }], 25: [{ kenmerk: "martiaal", schade: 1.1 }] } },
  // Spreukkracht (stat "spreuk") maakt alleen spreuken sterker; de mijlpalen gelden voor elke move (begin, balk, plekken: kenmerken.js)
  spreukkunst: { naam: "Spreukkunst", icoon: "vuur", groep: "kunst", tekst: "Sterkere spreuken, en je kunt er vaker een doen en meer meenemen.",
    per: (n) => [{ stat: "spreuk", plus: 2 * n }],
    mijlpalen: { 5: [{ stat: "begin", plus: 2 }], 10: [{ stat: "plekken", plus: 1 }], 15: [{ stat: "balk", plus: -1 }], 20: [{ stat: "plekken", plus: 1 }], 25: [{ stat: "spreuk", plus: 10 }] } },
  charisma: { naam: "Charisma", icoon: "lauwer", groep: "kunst", tekst: "Je krijgt het publiek sneller mee.",
    per: (n) => [{ stat: "charisma", plus: n }],
    mijlpalen: { 5: [{ stat: "charisma", plus: 1 }], 10: [{ kenmerk: "publiek", kost: 0.7 }], 15: [{ stat: "charisma", plus: 2 }], 20: [{ stat: "charisma", plus: 2 }], 25: [{ stat: "charisma", plus: 4 }] } },
};
export const STAT_IDS = Object.keys(STATS);

// ---- level en ervaring
// Van level L naar L + 1: 100 · L. Het tempo zit niet hier maar in data/ervaring.js: een gevecht
// geeft een deel van wat je voor je volgende level nodig hebt, en in een oud gebied steeds minder.
export const nodig = (L) => 100 * L;
export const XP_VOOR = [0, 0];                   // XP_VOOR[L]: alle xp samen om level L te halen
for (let L = 2; L <= MAX_LEVEL; L++) XP_VOOR[L] = XP_VOOR[L - 1] + nodig(L - 1);
export function levelVan(xp = 0) { let L = 1; while (L < MAX_LEVEL && xp >= XP_VOOR[L + 1]) L++; return L; }
export const levelNu = (save) => levelVan(save?.ervaring);
// Hoe ver je bent naar het volgende level: { L, heb, van } (van 0: het hoogste level).
export function voortgang(save) {
  const xp = save?.ervaring ?? 0, L = levelVan(xp);
  return L >= MAX_LEVEL ? { L, heb: 0, van: 0 } : { L, heb: xp - XP_VOOR[L], van: nodig(L) };
}
// Level met een komma erachter (6,25 = een kwart op weg naar 7), en de xp die daarbij hoort.
export const stand = (save) => { const { L, heb, van } = voortgang(save); return van ? L + heb / van : L; };
export function xpOp(stand) {
  const s = Math.max(1, Math.min(MAX_LEVEL, stand)), L = Math.floor(s);
  return Math.round(XP_VOOR[L] + (s - L) * nodig(L));
}
// Xp erbij. Geeft { xp, van, naar } (van en naar: je level ervoor en erna).
export function geefXp(save, xp) {
  const van = levelNu(save), n = Number.isFinite(xp) && xp > 0 ? Math.round(xp) : 0;
  save.ervaring = Math.min(XP_VOOR[MAX_LEVEL], (save.ervaring ?? 0) + n);
  return { xp: n, van, naar: levelNu(save) };
}

// ---- punten
export const puntenIn = (save, id) => save?.punten?.[id] ?? 0;
export const verdeeld = (punten) => Object.values(punten ?? {}).reduce((t, n) => t + n, 0);
export const totaalPunten = (save) => levelNu(save) - 1;
export const vrijePunten = (save) => Math.max(0, totaalPunten(save) - verdeeld(save?.punten));
export const aanpassingenOp = (id, n) => (n > 0 ? [...STATS[id].per(n), ...MIJLPALEN.filter((m) => m <= n).flatMap((m) => STATS[id].mijlpalen[m] ?? [])] : []);
export const puntAanpassingen = (save) => STAT_IDS.flatMap((id) => aanpassingenOp(id, puntenIn(save, id)));
// Mag je dit item gebruiken? Geeft wat er nog ontbreekt: [{ id, naam, nodig, heb }].
export const eisMist = (save, eis) => Object.entries(eis ?? {}).filter(([id, n]) => puntenIn(save, id) < n).map(([id, n]) => ({ id, naam: STATS[id]?.naam ?? id, nodig: n, heb: puntenIn(save, id) }));
export const eisTekst = (eis) => Object.entries(eis ?? {}).map(([id, n]) => `${STATS[id]?.naam ?? id} ${n}`).join(", ");

// ---- Soulpoints: elke twee uur één (twaalf per dag), en je kunt er hoogstens tien bewaren.
export const SOUL_MAX = 10, SOUL_MS = 2 * 3600_000, RESPEC = 2;
// Hoeveel je er nu hebt: { n, t, straks } (straks: ms tot de volgende, 0 als je vol zit).
export function soulStand(save, nu = Date.now()) {
  const s = save?.soul ?? { n: SOUL_MAX, t: nu };
  const bij = Math.max(0, Math.floor((nu - s.t) / SOUL_MS)), n = Math.min(SOUL_MAX, s.n + bij);
  if (n >= SOUL_MAX) return { n, t: nu, straks: 0 };
  const t = s.t + bij * SOUL_MS;
  return { n, t, straks: Math.min(SOUL_MS, t + SOUL_MS - nu) };
}
// Uitgeven: geeft false (en doet niets) als je er te weinig hebt.
export function geefUit(save, hoeveel, nu = Date.now()) {
  const { n, t } = soulStand(save, nu);
  if (n < hoeveel) return false;
  save.soul = { n: n - hoeveel, t };
  return true;
}

// ---- nieuwe en oude saves
// Vroeger had elke skill een eigen level (save.xp, en daarvoor save.training). Wie toen al speelde,
// begint op het level dat bij zijn verhaal hoort (PER_VERHAAL levels per gewonnen verhaalgevecht)
// en mag al zijn punten opnieuw verdelen.
export const PER_VERHAAL = 1.25;
export function beginXp(voortgang = {}, verhaal = "klaar") {
  const gewonnen = Object.entries(voortgang ?? {}).reduce((t, [id, n]) => t + (id === "woud" && verhaal === "bos" ? 0 : Math.max(0, +n || 0)), 0);
  return xpOp(1 + gewonnen * PER_VERHAAL);
}
export const beginSoul = (nu = Date.now()) => ({ n: SOUL_MAX, t: nu });
export function vulLevel(save) {
  save.ervaring ??= beginXp(save.voortgang, save.verhaal);
  save.punten ??= {};
  save.soul ??= beginSoul();
  delete save.xp; delete save.training;
  return save;
}
