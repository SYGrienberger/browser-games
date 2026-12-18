// Het kamp: wat je kunt kopen (smid en kleermaker), training, en hoe je uitrusting
// je vechtkracht bepaalt. Geen graphics hier, zodat scripts/check.js het kan testen.
import { START } from "../data/tegenstanders.js";
import { PANTSER, stuk } from "./regels.js";

// bonus: hp (leven), sta (uithouding), kracht, beh (behendigheid), charisma
// look: wat de laag in figuur.js tekent; kleur: of je het mag verven
// waar: in welke gebieden het te koop is (in het woud eenvoudig spul, in de stad Romeins)
// tab: onder welk tabblad het in de winkel staat
// Wapenwaarden staan in spel/regels.js (WAPENS), pantser en helmen in PANTSER.
const W = ["woud"], N = ["noviomagus"], WN = ["woud", "noviomagus"];
export const ITEMS = [
  // ---- smid: wapens
  { id: "framea", slot: "wapen", tab: "speer", winkel: "smid", waar: WN, naam: "Framea", prijs: 0, look: { id: "framea" }, tekst: "Lange speer van de Bataven: raakt al van 2 vakken ver." },
  { id: "ever", slot: "wapen", tab: "speer", winkel: "smid", waar: W, naam: "Everspeer", prijs: 55, look: { id: "ever" }, tekst: "Jachtspeer met een dwarshout, zodat een everzwijn (of een Romein) niet doorloopt." },
  { id: "hasta", slot: "wapen", tab: "speer", winkel: "smid", waar: N, naam: "Hasta", prijs: 110, look: { id: "hasta" }, tekst: "Romeinse stootspeer met een brede ijzeren punt." },
  { id: "pilum", slot: "wapen", tab: "speer", winkel: "smid", waar: N, naam: "Pilum", prijs: 190, look: { id: "pilum" }, tekst: "Lange ijzeren schacht: prikt door pantser en schild." },
  { id: "seax", slot: "wapen", tab: "zwaard", winkel: "smid", waar: W, naam: "Seax", prijs: 40, look: { id: "seax" }, tekst: "Groot kapmes. Wie dichtbij komt, krijgt het te voelen." },
  { id: "pugio", slot: "wapen", tab: "zwaard", winkel: "smid", waar: N, naam: "Pugio", prijs: 80, look: { id: "pugio" }, tekst: "Dolk van een legionair: vaak een rake steek tussen de platen." },
  { id: "gladius", slot: "wapen", tab: "zwaard", winkel: "smid", waar: N, naam: "Gladius", prijs: 130, look: { id: "gladius" }, bonus: { beh: 1 }, tekst: "Kort Romeins zwaard: van dichtbij, snel en zuiver." },
  { id: "spatha", slot: "wapen", tab: "zwaard", winkel: "smid", waar: N, naam: "Spatha", prijs: 230, look: { id: "spatha" }, tekst: "Lang zwaard van de ruiterij. Hakt hard, maar pantser houdt het tegen." },
  { id: "knots", slot: "wapen", tab: "knots", winkel: "smid", waar: W, naam: "Knots", prijs: 70, look: { id: "knots" }, bonus: { kracht: 1 }, tekst: "Eikenhout met ijzeren punten. Deukt helmen." },
  { id: "hamer", slot: "wapen", tab: "knots", winkel: "smid", waar: W, naam: "Smidshamer", prijs: 95, look: { id: "hamer" }, tekst: "Brands eigen hamer. Wie hem op zijn helm krijgt, ziet sterretjes." },
  { id: "bijl", slot: "wapen", tab: "knots", winkel: "smid", waar: W, naam: "Strijdbijl", prijs: 120, look: { id: "bijl" }, bonus: { kracht: 1 }, tekst: "Hakt dwars door een schild heen." },
  { id: "vleugel", slot: "wapen", tab: "knots", winkel: "smid", waar: N, naam: "Vleugelknots", prijs: 210, look: { id: "vleugel" }, tekst: "IJzeren knots met scherpe vleugels. Slaat lorica's plat." },
  // ---- smid: schilden
  { id: "geen-schild", slot: "schild", tab: "schild", winkel: "smid", waar: WN, naam: "Geen schild", prijs: 0, look: { id: "geen" }, blok: 0.75, bonus: { beh: 1 }, tekst: "Lichter en wendbaarder, maar blokken doet pijn." },
  { id: "rond", slot: "schild", tab: "schild", winkel: "smid", waar: WN, naam: "Rond schild", prijs: 0, look: { id: "rond" }, blok: 0.45, kleur: "schild", tekst: "Lindehout met een ijzeren knop. Blokt de helft." },
  { id: "parma", slot: "schild", tab: "schild", winkel: "smid", waar: N, naam: "Parma", prijs: 70, look: { id: "parma" }, blok: 0.38, kleur: "schild", tekst: "Klein rond schild met een ijzeren rand." },
  { id: "scutum", slot: "schild", tab: "schild", winkel: "smid", waar: N, naam: "Scutum", prijs: 120, look: { id: "scutum" }, blok: 0.28, bonus: { beh: -1 }, kleur: "schild", tekst: "Groot Romeins schild: blokt bijna alles, maar is zwaar." },
  // ---- smid: pantser en helmen (bescherming: zie PANTSER in spel/regels.js)
  { id: "geen-pantser", slot: "pantser", tab: "pantser", winkel: "smid", waar: WN, naam: "Geen pantser", prijs: 0, look: { id: "geen" } },
  { id: "leer", slot: "pantser", tab: "pantser", winkel: "smid", waar: WN, naam: "Leren borststuk", prijs: 60, look: { id: "leer" }, tekst: "Gehard leer met klinknagels." },
  { id: "malien", slot: "pantser", tab: "pantser", winkel: "smid", waar: N, naam: "Maliënkolder", prijs: 160, look: { id: "malien" }, bonus: { beh: -1 }, tekst: "Duizenden ijzeren ringetjes. Zit als gegoten." },
  { id: "wambuis", slot: "pantser", tab: "pantser", winkel: "smid", waar: W, naam: "Gewatteerd wambuis", prijs: 70, look: { id: "wambuis" }, tekst: "Lagen linnen en wol, dik gestikt. Vangt knotsen beter op dan ijzer." },
  { id: "schubben", slot: "pantser", tab: "pantser", winkel: "smid", waar: N, naam: "Schubbenpantser", prijs: 210, look: { id: "schubben" }, bonus: { beh: -1 }, tekst: "Lorica squamata: bronzen schubben op linnen. Stevig, maar de draadjes knappen." },
  { id: "lorica", slot: "pantser", tab: "pantser", winkel: "smid", waar: N, naam: "Lorica", prijs: 260, look: { id: "lorica" }, bonus: { beh: -1 }, tekst: "IJzeren platen van een legionair. Het stevigste wat er is." },
  // ---- smid: armen en benen
  { id: "geen-armen", slot: "armen", tab: "leden", winkel: "smid", waar: WN, naam: "Blote armen", prijs: 0, look: { id: "geen" } },
  { id: "armstukken", slot: "armen", tab: "leden", winkel: "smid", waar: W, naam: "Leren armstukken", prijs: 30, look: { id: "armstukken" }, tekst: "Geharde lappen leer om de onderarmen." },
  { id: "manica", slot: "armen", tab: "leden", winkel: "smid", waar: N, naam: "Manica", prijs: 95, look: { id: "manica" }, tekst: "Gelede ijzeren mouw voor je zwaardarm, zoals de gladiatoren." },
  { id: "geen-benen", slot: "benen", tab: "leden", winkel: "smid", waar: WN, naam: "Blote schenen", prijs: 0, look: { id: "geen" } },
  { id: "beenkappen", slot: "benen", tab: "leden", winkel: "smid", waar: W, naam: "Leren beenkappen", prijs: 30, look: { id: "beenkappen" }, tekst: "Om de schenen gebonden. Beter dan blauwe plekken." },
  { id: "ocreae", slot: "benen", tab: "leden", winkel: "smid", waar: N, naam: "Ocreae", prijs: 100, look: { id: "ocreae" }, tekst: "Bronzen scheenplaten van een centurio." },
  { id: "geen-helm", slot: "helm", tab: "helm", winkel: "smid", waar: WN, naam: "Geen helm", prijs: 0, look: { id: "geen" }, tekst: "Laat je kapsel zien." },
  { id: "kap", slot: "helm", tab: "helm", winkel: "smid", waar: W, naam: "Leren kap", prijs: 35, look: { id: "kap" }, bonus: { hp: 4 } },
  { id: "wolf", slot: "helm", tab: "helm", winkel: "smid", waar: W, naam: "Wolfskop", prijs: 120, look: { id: "wolf" }, bonus: { hp: 4, charisma: 3 }, tekst: "Het publiek huivert als je binnenkomt. Zit wel los." },
  { id: "brons", slot: "helm", tab: "helm", winkel: "smid", waar: N, naam: "Bronzen helm", prijs: 90, look: { id: "brons" }, bonus: { hp: 4 } },
  { id: "galea", slot: "helm", tab: "helm", winkel: "smid", waar: N, naam: "Galea", prijs: 150, look: { id: "galea" }, bonus: { hp: 6, charisma: 1 }, tekst: "Romeinse helm met rode kam." },
  // ---- kleermaker
  { id: "bloot", slot: "boven", winkel: "kleermaker", waar: WN, naam: "Ontbloot", prijs: 0, look: { id: "bloot" }, bonus: { charisma: 1 }, tekst: "Laat die spieren maar zien." },
  { id: "tuniek", slot: "boven", winkel: "kleermaker", waar: WN, naam: "Tuniek", prijs: 0, look: { id: "tuniek" }, kleur: "boven" },
  { id: "mouwloos", slot: "boven", winkel: "kleermaker", waar: W, naam: "Mouwloze tuniek", prijs: 15, look: { id: "mouwloos" }, kleur: "boven", bonus: { beh: 1 } },
  { id: "lang", slot: "boven", winkel: "kleermaker", waar: N, naam: "Tuniek met lange mouwen", prijs: 30, look: { id: "lang" }, kleur: "boven", tekst: "Warm, en de mouwen houden een schram tegen." },
  { id: "ruit", slot: "onder", winkel: "kleermaker", waar: WN, naam: "Ruitbroek", prijs: 0, look: { id: "ruit" }, kleur: "onder" },
  { id: "lendendoek", slot: "onder", winkel: "kleermaker", waar: WN, naam: "Lendendoek", prijs: 0, look: { id: "lendendoek" }, kleur: "onder" },
  { id: "broek", slot: "onder", winkel: "kleermaker", waar: W, naam: "Effen broek", prijs: 15, look: { id: "broek" }, kleur: "onder" },
  { id: "korte", slot: "onder", winkel: "kleermaker", waar: WN, naam: "Korte broek", prijs: 15, look: { id: "korte" }, kleur: "onder", bonus: { beh: 1 } },
  { id: "rok", slot: "onder", winkel: "kleermaker", waar: N, naam: "Leren rok", prijs: 35, look: { id: "rok" }, kleur: "onder", tekst: "Stroken hard leer over je dijen." },
  { id: "blootsvoets", slot: "schoenen", winkel: "kleermaker", waar: WN, naam: "Blootsvoets", prijs: 0, look: { id: "blootsvoets" } },
  { id: "sandalen", slot: "schoenen", winkel: "kleermaker", waar: WN, naam: "Sandalen", prijs: 0, look: { id: "sandalen" } },
  { id: "windsels", slot: "schoenen", winkel: "kleermaker", waar: W, naam: "Beenwindsels", prijs: 20, look: { id: "windsels" }, bonus: { sta: 4 } },
  { id: "laarzen", slot: "schoenen", winkel: "kleermaker", waar: WN, naam: "Laarzen", prijs: 30, look: { id: "laarzen" }, bonus: { sta: 6 } },
  { id: "geen-mantel", slot: "mantel", winkel: "kleermaker", waar: WN, naam: "Geen mantel", prijs: 0, look: { id: "geen" } },
  { id: "mantel", slot: "mantel", winkel: "kleermaker", waar: WN, naam: "Wollen mantel", prijs: 45, look: { id: "mantel" }, kleur: "mantel", bonus: { charisma: 1 } },
  { id: "vel", slot: "mantel", winkel: "kleermaker", waar: W, naam: "Berenvel", prijs: 110, look: { id: "vel" }, bonus: { charisma: 2 }, tekst: "Zelf gevangen, zegt de verkoper. Dik genoeg voor een knots." },
  { id: "geen-sieraad", slot: "sieraad", winkel: "kleermaker", waar: WN, naam: "Geen sieraden", prijs: 0, look: { id: "geen" } },
  { id: "armbanden", slot: "sieraad", winkel: "kleermaker", waar: WN, naam: "Armbanden", prijs: 30, look: { id: "armbanden" }, bonus: { charisma: 1 } },
  { id: "torques", slot: "sieraad", winkel: "kleermaker", waar: WN, naam: "Gouden halsring", prijs: 60, look: { id: "torques" }, bonus: { charisma: 2 } },
  { id: "beide", slot: "sieraad", winkel: "kleermaker", waar: N, naam: "Halsring + armbanden", prijs: 85, look: { id: "beide" }, bonus: { charisma: 3 } },
];
for (const i of ITEMS) i.tab ??= i.slot;
export const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
// De afdelingen van een winkel (de rail rechts in beeld): id = item.tab, icoon uit ui/pixel.js.
// Een nieuwe afdeling = een regel hier en items met die tab.
const afd = (id, naam, kort, icoon = id) => ({ id, naam, kort, icoon });
export const TABS = {
  smid: [afd("speer", "Speren", "Speer"), afd("zwaard", "Zwaarden en messen", "Zwaard"), afd("knots", "Knotsen en bijlen", "Bijl"), afd("schild", "Schilden", "Schild"),
    afd("pantser", "Pantser", "Pantser"), afd("helm", "Helmen", "Helm"), afd("leden", "Armen en benen", "Leden")],
  kleermaker: [afd("boven", "Bovenkleding", "Boven"), afd("onder", "Broek of rok", "Broek"), afd("schoenen", "Schoenen", "Schoen"), afd("mantel", "Mantels", "Mantel"), afd("sieraad", "Sieraden", "Sieraad")],
};
// Wat een winkel in dit gebied laat zien: wat er te koop is, plus wat je al hebt.
export const inWinkel = (save, gebied, soort, tab) => ITEMS.filter((i) => i.winkel === soort && i.tab === tab && (i.waar.includes(gebied) || save.bezit.includes(i.id)));
export const VERF = ["#3f8f46", "#2f5d8a", "#b8323a", "#d9b44a", "#7a4a26", "#e4dcc6", "#6a3f8a", "#2e2a30", "#c0581e"];

export const TRAINING = [
  { id: "kracht", naam: "Kracht", tekst: "Harder slaan", stat: "kracht", per: 1 },
  { id: "beh", naam: "Behendigheid", tekst: "Vaker raak, minder vaak geraakt", stat: "beh", per: 1 },
  { id: "hp", naam: "Gezondheid", tekst: "Meer leven", stat: "hp", per: 8 },
  { id: "sta", naam: "Uithouding", tekst: "Langer volhouden", stat: "sta", per: 8 },
  { id: "charisma", naam: "Charisma", tekst: "Het publiek sneller mee", stat: "charisma", per: 1 },
];
export const trainPrijs = (niveau) => 20 + niveau * 15;

// Een nieuwe opslag, en oudere opslag aanvullen met wat later is bijgekomen.
export function vulAan(save) {
  save.goud ??= 0; save.winst ??= 0; save.verlies ??= 0;
  save.bezit ??= ITEMS.filter((i) => i.prijs === 0).map((i) => i.id);
  for (const i of ITEMS) if (i.prijs === 0 && !save.bezit.includes(i.id)) save.bezit.push(i.id);
  save.aan ??= { wapen: "framea", schild: "rond", pantser: "geen-pantser", helm: "geen-helm", armen: "geen-armen", benen: "geen-benen", boven: "tuniek", onder: "ruit", schoenen: "sandalen", mantel: "geen-mantel", sieraad: "geen-sieraad" };
  for (const slot of ["armen", "benen"]) save.aan[slot] ??= `geen-${slot}`;
  save.verf ??= { boven: "#3f8f46", trim: "#d9b44a", onder: "#d9b44a", mantel: "#7a4a26", schild: "#3f8f46", schild2: "#d9b44a", patroon: "half" };
  save.training ??= {};
  save.slijt ??= {};          // item-id → hoeveel er nog van over is (vol: weggelaten)
  save.gezien ??= {};         // gebied → of je de aankomst al hebt gezien
  save.winkels ??= {};        // verkoper → { kocht: of je de vorige keer iets kocht }
  return save;
}

// Wat figuur.js moet tekenen voor deze uitrusting (aan = per slot een item-id).
// schade(id): optioneel, 0..1 hoe gehavend een stuk is (zie beschadig in figuur.js).
export function uitrustingLook(aan, verf, schade) {
  const look = {};
  for (const [slot, id] of Object.entries(aan)) {
    const it = ITEM[id]; if (!it) continue;
    const l = { ...it.look };
    if (it.kleur === "boven") Object.assign(l, { kleur: verf.boven, trim: verf.trim });
    if (it.kleur === "onder") l.kleur = verf.onder;
    if (it.kleur === "mantel") l.kleur = verf.mantel;
    if (it.kleur === "schild") Object.assign(l, { kleur: verf.schild, kleur2: verf.schild2, patroon: verf.patroon });
    const k = schade?.(id) ?? 0; if (k > 0) l.schade = k;
    look[slot] = l;
  }
  return look;
}

// ---- pantser: slijt in gevechten, de smid repareert het (kleding slijt niet)
export const beschermtVan = (id) => PANTSER[ITEM[id]?.look.id];                  // ook kleding
const pantserVan = (id) => { const p = beschermtVan(id); return p && !p.vast ? p : null; };  // alleen wat slijt
export const slijt = (id) => !!pantserVan(id);
export const duurVan = (save, id) => save.slijt?.[id] ?? pantserVan(id)?.duur ?? 0;
export const schadeVan = (save, id) => { const p = pantserVan(id); return p ? 1 - duurVan(save, id) / p.duur : 0; };
export const kapot = (save, id) => !!pantserVan(id) && duurVan(save, id) <= 0;
export const reparatiePrijs = (save, id) => { const p = pantserVan(id); return p ? Math.ceil(ITEM[id].prijs * 0.5 * (1 - duurVan(save, id) / p.duur)) : 0; };
export function repareer(save, id) { delete save.slijt[id]; }
// Wat je aan hebt, zonder kapot pantser (dat ben je kwijtgeraakt tot het gerepareerd is).
export function heelAan(save, aan = save.aan) {
  const a = { ...aan };
  for (const [slot, id] of Object.entries(a)) if (kapot(save, id)) a[slot] = `geen-${slot}`;
  return a;
}
// Na een gevecht: wat er van je pantser over is terugschrijven.
export function naGevecht(save, strijder, aan = save.aan) {
  for (const id of Object.values(aan)) {
    const p = pantserVan(id); if (!p) continue;
    const st = strijder.stukken.find((s) => s.id === ITEM[id].look.id);
    const over = st ? Math.round(st.duur * 10) / 10 : (duurVan(save, id) > 0 ? 0 : duurVan(save, id));
    if (over >= p.duur) delete save.slijt[id]; else save.slijt[id] = over;
  }
}

// Vechtwaarden: start + training + uitrusting.
export function vechtwaarden(save, aan = save.aan) {
  const s = { ...START.stats };
  for (const t of TRAINING) s[t.stat] += (save.training[t.id] ?? 0) * t.per;
  for (const id of Object.values(aan)) for (const [k, v] of Object.entries(ITEM[id]?.bonus ?? {})) s[k] += v;
  s.beh = Math.max(1, s.beh);
  const stukken = Object.values(aan).filter((id) => beschermtVan(id)).map((id) => stuk(ITEM[id].look.id, duurVan(save, id))).filter((p) => p.duur > 0);
  return { ...s, wapen: ITEM[aan.wapen]?.look.id ?? "geen", blok: ITEM[aan.schild]?.blok ?? 0.75, stukken };
}
