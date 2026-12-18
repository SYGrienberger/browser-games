// Skills: je wordt beter in wat je doet, zoals in RuneScape. Elke skill heeft xp en een level
// (1 tot 99); wat het level oplevert, zijn gewone aanpassingen (spel/kenmerken.js).
//
// Xp verdien je in gevechten, uit wat er echt gebeurde: xpVan() speelt de actielog na en kijkt
// naar de gebeurtenissen (je raakt, je ontwijkt, je rent …). De server doet precies hetzelfde
// (worker/scheidsrechter.js, worker/raid.js), dus xp is niet te vervalsen.
//
//   SKILLS[id] = { naam, icoon, tekst, aanpassingen(level) → [...] }
//   xp per gebeurtenis: XP_REGELS hieronder (een nieuwe skill = een regel in SKILLS en wat
//   regels in XP_REGELS; een nieuwe moveset kan zo zijn eigen skill krijgen, bv. vechtkunst)
//
// save.xp = { kracht: 1234, … }
import { maakGevecht, doe, aanZet } from "./strijd.js";


const trap = (L, per) => Math.floor((L - 1) / per);
export const SKILLS = {
  kracht: { naam: "Kracht", icoon: "vuist", tekst: "Harder slaan. Xp: raak slaan en schoppen.",
    aanpassingen: (L) => [{ stat: "kracht", plus: trap(L, 8) }] },
  behendigheid: { naam: "Behendigheid", icoon: "bliksem", tekst: "Vaker raak, minder vaak geraakt. Xp: snelle treffers en ontwijken.",
    aanpassingen: (L) => [{ stat: "beh", plus: trap(L, 10) }] },
  gezondheid: { naam: "Gezondheid", icoon: "hart", tekst: "Meer leven. Xp: klappen opvangen en verdedigen.",
    aanpassingen: (L) => [{ stat: "hp", plus: L - 1 }] },
  uithouding: { naam: "Uithouding", icoon: "voet", tekst: "Langer volhouden; rennen en lopen kost minder. Xp: rennen, lopen, vaardigheden.",
    aanpassingen: (L) => [{ stat: "sta", plus: L - 1 }, { kenmerk: "ren", kost: 1 - (L - 1) / 300 }, { kenmerk: "lopen", kost: 1 - (L - 1) / 300 }] },
  charisma: { naam: "Charisma", icoon: "duim", tekst: "Het publiek sneller mee. Xp: het publiek opzwepen en spektakel.",
    aanpassingen: (L) => [{ stat: "charisma", plus: trap(L, 10) }] },
};
export const MAX_LEVEL = 99;

// Hoeveel xp je nodig hebt voor een level (de bekende kromme, maar tien keer zo snel).
export const XP_VOOR = [0, 0];
for (let L = 2, t = 0; L <= MAX_LEVEL; L++) { t += Math.floor(L - 1 + 300 * 2 ** ((L - 1) / 7)); XP_VOOR[L] = Math.floor(t / 40); }
export function levelVan(xp = 0) { let L = 1; while (L < MAX_LEVEL && xp >= XP_VOOR[L + 1]) L++; return L; }
export const levels = (save) => Object.fromEntries(Object.keys(SKILLS).map((id) => [id, levelVan(save?.xp?.[id])]));
export const totaalLevel = (save) => Object.values(levels(save)).reduce((t, L) => t + L, 0);
// Hoe ver je bent naar het volgende level (0..1).
export function voortgang(xp = 0) {
  const L = levelVan(xp); if (L >= MAX_LEVEL) return 1;
  return (xp - XP_VOOR[L]) / (XP_VOOR[L + 1] - XP_VOOR[L]);
}
// Alle aanpassingen van je skills (voor vechtwaarden in winkel.js).
export const skillAanpassingen = (save) => Object.entries(levels(save)).flatMap(([id, L]) => SKILLS[id].aanpassingen(L));

// ---- xp uit een gevecht
// Per gebeurtenis van een actie: (e, ik, mijn) → [skill, xp] of een lijst daarvan.
// ik: het id van de speler; mijn: of het zijn eigen beurt was.
const XP_REGELS = [
  (e, ik) => e.type === "aanval" && e.wie === ik && e.raak && [["kracht", e.schade * 2], ...(e.soort === "snel" ? [["behendigheid", 6]] : [])],
  (e, ik) => e.type === "schop" && e.wie === ik && e.raak && [["kracht", e.schade * 2 + 4]],
  (e, ik) => e.type === "aanval" && e.doel === ik && !e.raak && [["behendigheid", 6]],
  (e, ik) => e.type === "aanval" && e.doel === ik && e.raak && [["gezondheid", e.schade * 2 + (e.geblokt ? 4 : 0)]],
  (e, ik) => e.type === "lopen" && e.wie === ik && [["uithouding", e.ren ? 8 : 2]],
  (e, ik) => e.type === "rust" && e.wie === ik && [["uithouding", 3]],
  (e, ik) => e.type === "vaardigheid" && e.wie === ik && [["uithouding", 6]],
  (e, ik) => e.type === "verdedig" && e.wie === ik && [["gezondheid", 3]],
  (e, ik) => e.type === "uitdagen" && e.wie === ik && [["charisma", 8]],
  (e, ik, mijn, team) => e.type === "publiek" && mijn && Math.sign(e.delta) === (team === "a" ? 1 : -1) && [["charisma", Math.round(Math.abs(e.delta) * 0.3)]],
];
// Speelt het gevecht na (opzet + log) en telt de xp van strijder id.
export function xpVan(opzet, log, id) {
  const g = maakGevecht(opzet), xp = {}, team = g.s[id]?.team;
  if (!team) return xp;
  for (const a of log) {
    if (g.klaar) break;
    const mijn = aanZet(g).id === id;
    for (const e of doe(g, a)) for (const r of XP_REGELS) for (const [k, n] of r(e, id, mijn, team) || []) if (n > 0) xp[k] = (xp[k] ?? 0) + Math.round(n);
  }
  return xp;
}
// Xp bij je save optellen. Geeft de levels die erbij kwamen: [{ id, naam, van, naar }].
export function geefXp(save, xp) {
  save.xp ??= {};
  const erbij = [];
  for (const [id, n] of Object.entries(xp ?? {})) {
    if (!SKILLS[id] || !(n > 0)) continue;
    const van = levelVan(save.xp[id]);
    save.xp[id] = (save.xp[id] ?? 0) + Math.round(n);
    const naar = levelVan(save.xp[id]);
    if (naar > van) erbij.push({ id, naam: SKILLS[id].naam, van, naar });
  }
  return erbij;
}

// Van de oude training (met geld) naar xp: je houdt wat je had.
const VAN_TRAINING = { kracht: ["kracht", 8], beh: ["behendigheid", 10], hp: ["gezondheid", 8], sta: ["uithouding", 8], charisma: ["charisma", 10] };
export function vanTraining(save) {
  if (!save.training) return save;
  save.xp ??= {};
  for (const [t, n] of Object.entries(save.training)) {
    const [id, per] = VAN_TRAINING[t] ?? []; if (!id || !(n > 0)) continue;
    save.xp[id] = Math.max(save.xp[id] ?? 0, XP_VOOR[Math.min(MAX_LEVEL, 1 + per * n)]);
  }
  delete save.training;
  return save;
}
