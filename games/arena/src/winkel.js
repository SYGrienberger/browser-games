// Het kamp: wat je kunt kopen (smid en kleermaker), training, en hoe je uitrusting
// je vechtkracht bepaalt. Geen graphics hier, zodat scripts/check.js het kan testen.
import { START } from "./tegenstanders.js";

// bonus: hp (leven), sta (uithouding), kracht, beh (behendigheid), pantser, charisma
// look: wat de laag in figuur.js tekent; kleur: of je het mag verven
export const ITEMS = [
  // ---- smid
  { id: "framea", slot: "wapen", winkel: "smid", naam: "Framea", prijs: 0, look: { id: "framea" }, tekst: "Lange speer van de Bataven: raakt al van 2 vakken ver." },
  { id: "gladius", slot: "wapen", winkel: "smid", naam: "Gladius", prijs: 60, look: { id: "gladius" }, bonus: { beh: 1 }, tekst: "Kort Romeins zwaard: van dichtbij, maar snel en zuiver." },
  { id: "knots", slot: "wapen", winkel: "smid", naam: "Knots", prijs: 70, look: { id: "knots" }, bonus: { kracht: 1 }, tekst: "Eikenhout met ijzeren punten." },
  { id: "bijl", slot: "wapen", winkel: "smid", naam: "Strijdbijl", prijs: 120, look: { id: "bijl" }, bonus: { kracht: 1 }, tekst: "Hakt dwars door een schild heen." },
  { id: "geen-schild", slot: "schild", winkel: "smid", naam: "Geen schild", prijs: 0, look: { id: "geen" }, blok: 0.75, bonus: { beh: 1 }, tekst: "Lichter en wendbaarder, maar blokken doet pijn." },
  { id: "rond", slot: "schild", winkel: "smid", naam: "Rond schild", prijs: 0, look: { id: "rond" }, blok: 0.45, kleur: "schild", tekst: "Lindehout met een ijzeren knop. Blokt de helft." },
  { id: "scutum", slot: "schild", winkel: "smid", naam: "Scutum", prijs: 90, look: { id: "scutum" }, blok: 0.28, bonus: { beh: -1 }, kleur: "schild", tekst: "Groot Romeins schild: blokt bijna alles, maar is zwaar." },
  { id: "geen-pantser", slot: "pantser", winkel: "smid", naam: "Geen pantser", prijs: 0, look: { id: "geen" } },
  { id: "leer", slot: "pantser", winkel: "smid", naam: "Leren borststuk", prijs: 60, look: { id: "leer" }, bonus: { pantser: 1 }, tekst: "Gehard leer met klinknagels." },
  { id: "malien", slot: "pantser", winkel: "smid", naam: "Maliënkolder", prijs: 160, look: { id: "malien" }, bonus: { pantser: 2, beh: -1 }, tekst: "Duizenden ijzeren ringetjes." },
  { id: "lorica", slot: "pantser", winkel: "smid", naam: "Lorica", prijs: 240, look: { id: "lorica" }, bonus: { pantser: 3, beh: -1 }, tekst: "Buit van een legionair: ijzeren platen." },
  { id: "geen-helm", slot: "helm", winkel: "smid", naam: "Geen helm", prijs: 0, look: { id: "geen" }, tekst: "Laat je kapsel zien." },
  { id: "kap", slot: "helm", winkel: "smid", naam: "Leren kap", prijs: 35, look: { id: "kap" }, bonus: { hp: 6 } },
  { id: "brons", slot: "helm", winkel: "smid", naam: "Bronzen helm", prijs: 90, look: { id: "brons" }, bonus: { hp: 6, pantser: 1 } },
  { id: "wolf", slot: "helm", winkel: "smid", naam: "Wolfskop", prijs: 120, look: { id: "wolf" }, bonus: { hp: 6, charisma: 3 }, tekst: "Het publiek huivert als je binnenkomt." },
  { id: "galea", slot: "helm", winkel: "smid", naam: "Galea", prijs: 150, look: { id: "galea" }, bonus: { hp: 10, pantser: 1, charisma: 1 }, tekst: "Romeinse helm met rode kam." },
  // ---- kleermaker
  { id: "bloot", slot: "boven", winkel: "kleermaker", naam: "Ontbloot", prijs: 0, look: { id: "bloot" }, bonus: { charisma: 1 }, tekst: "Laat die spieren maar zien." },
  { id: "tuniek", slot: "boven", winkel: "kleermaker", naam: "Tuniek", prijs: 0, look: { id: "tuniek" }, kleur: "boven" },
  { id: "mouwloos", slot: "boven", winkel: "kleermaker", naam: "Mouwloze tuniek", prijs: 15, look: { id: "mouwloos" }, kleur: "boven", bonus: { beh: 1 } },
  { id: "lang", slot: "boven", winkel: "kleermaker", naam: "Tuniek met lange mouwen", prijs: 30, look: { id: "lang" }, kleur: "boven", bonus: { hp: 4 } },
  { id: "ruit", slot: "onder", winkel: "kleermaker", naam: "Ruitbroek", prijs: 0, look: { id: "ruit" }, kleur: "onder" },
  { id: "lendendoek", slot: "onder", winkel: "kleermaker", naam: "Lendendoek", prijs: 0, look: { id: "lendendoek" }, kleur: "onder" },
  { id: "broek", slot: "onder", winkel: "kleermaker", naam: "Effen broek", prijs: 15, look: { id: "broek" }, kleur: "onder" },
  { id: "korte", slot: "onder", winkel: "kleermaker", naam: "Korte broek", prijs: 15, look: { id: "korte" }, kleur: "onder", bonus: { beh: 1 } },
  { id: "rok", slot: "onder", winkel: "kleermaker", naam: "Leren rok", prijs: 35, look: { id: "rok" }, kleur: "onder", bonus: { hp: 4 } },
  { id: "blootsvoets", slot: "schoenen", winkel: "kleermaker", naam: "Blootsvoets", prijs: 0, look: { id: "blootsvoets" } },
  { id: "sandalen", slot: "schoenen", winkel: "kleermaker", naam: "Sandalen", prijs: 0, look: { id: "sandalen" } },
  { id: "windsels", slot: "schoenen", winkel: "kleermaker", naam: "Beenwindsels", prijs: 20, look: { id: "windsels" }, bonus: { sta: 4 } },
  { id: "laarzen", slot: "schoenen", winkel: "kleermaker", naam: "Laarzen", prijs: 30, look: { id: "laarzen" }, bonus: { sta: 6 } },
  { id: "geen-mantel", slot: "mantel", winkel: "kleermaker", naam: "Geen mantel", prijs: 0, look: { id: "geen" } },
  { id: "mantel", slot: "mantel", winkel: "kleermaker", naam: "Wollen mantel", prijs: 45, look: { id: "mantel" }, kleur: "mantel", bonus: { charisma: 1 } },
  { id: "vel", slot: "mantel", winkel: "kleermaker", naam: "Berenvel", prijs: 110, look: { id: "vel" }, bonus: { charisma: 2, hp: 6 }, tekst: "Zelf gevangen, zegt de verkoper." },
  { id: "geen-sieraad", slot: "sieraad", winkel: "kleermaker", naam: "Geen sieraden", prijs: 0, look: { id: "geen" } },
  { id: "armbanden", slot: "sieraad", winkel: "kleermaker", naam: "Armbanden", prijs: 30, look: { id: "armbanden" }, bonus: { charisma: 1 } },
  { id: "torques", slot: "sieraad", winkel: "kleermaker", naam: "Gouden halsring", prijs: 60, look: { id: "torques" }, bonus: { charisma: 2 } },
  { id: "beide", slot: "sieraad", winkel: "kleermaker", naam: "Halsring + armbanden", prijs: 85, look: { id: "beide" }, bonus: { charisma: 3 } },
];
export const ITEM = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
export const SLOTS = {
  smid: [["wapen", "Wapens"], ["schild", "Schilden"], ["pantser", "Pantser"], ["helm", "Helmen"]],
  kleermaker: [["boven", "Bovenkleding"], ["onder", "Broek of rok"], ["schoenen", "Schoenen"], ["mantel", "Mantels"], ["sieraad", "Sieraden"]],
};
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
  save.goud ??= 0; save.winst ??= 0; save.verlies ??= 0; save.tegen ??= 0;
  save.bezit ??= ITEMS.filter((i) => i.prijs === 0).map((i) => i.id);
  for (const i of ITEMS) if (i.prijs === 0 && !save.bezit.includes(i.id)) save.bezit.push(i.id);
  save.aan ??= { wapen: "framea", schild: "rond", pantser: "geen-pantser", helm: "geen-helm", boven: "tuniek", onder: "ruit", schoenen: "sandalen", mantel: "geen-mantel", sieraad: "geen-sieraad" };
  save.verf ??= { boven: "#3f8f46", trim: "#d9b44a", onder: "#d9b44a", mantel: "#7a4a26", schild: "#3f8f46", schild2: "#d9b44a", patroon: "half" };
  save.training ??= {};
  save.woud ??= 1;      // volgende tegenstander in het woud (gebied 1); WOUD.length = baas verslagen, arena open
  return save;
}

// Wat figuur.js moet tekenen voor deze uitrusting (aan = per slot een item-id).
export function uitrustingLook(aan, verf) {
  const look = {};
  for (const [slot, id] of Object.entries(aan)) {
    const it = ITEM[id]; if (!it) continue;
    const l = { ...it.look };
    if (it.kleur === "boven") Object.assign(l, { kleur: verf.boven, trim: verf.trim });
    if (it.kleur === "onder") l.kleur = verf.onder;
    if (it.kleur === "mantel") l.kleur = verf.mantel;
    if (it.kleur === "schild") Object.assign(l, { kleur: verf.schild, kleur2: verf.schild2, patroon: verf.patroon });
    look[slot] = l;
  }
  return look;
}

// Vechtwaarden: start + training + uitrusting.
export function vechtwaarden(save, aan = save.aan) {
  const s = { ...START.stats };
  for (const t of TRAINING) s[t.stat] += (save.training[t.id] ?? 0) * t.per;
  for (const id of Object.values(aan)) for (const [k, v] of Object.entries(ITEM[id]?.bonus ?? {})) s[k] += v;
  s.beh = Math.max(1, s.beh);
  return { ...s, wapen: ITEM[aan.wapen]?.look.id ?? "geen", blok: ITEM[aan.schild]?.blok ?? 0.75 };
}
