// Bij de kleermaakster: kleding, schoenen, mantels en sieraden. De velden: zie data/items.js.
import { PLEKKEN } from "../kaart.js";
const W = ["woud"], N = ["noviomagus"], WN = ["woud", "noviomagus"], O = Object.keys(PLEKKEN);      // O: overal
export const KLEERMAKER = [
  // ---- kleermaker
  { id: "bloot", slot: "boven", winkel: "kleermaker", waar: O, naam: "Ontbloot", prijs: 0, look: { id: "bloot" }, bonus: { charisma: 1 }, tekst: "Laat die spieren maar zien." },
  { id: "tuniek", slot: "boven", winkel: "kleermaker", waar: O, naam: "Tuniek", prijs: 0, look: { id: "tuniek" }, kleur: "boven" },
  { id: "mouwloos", slot: "boven", buit: true, winkel: "kleermaker", waar: W, naam: "Mouwloze tuniek", prijs: 15, look: { id: "mouwloos" }, kleur: "boven", bonus: { beh: 1 }, aanpassingen: [{ kenmerk: "snel", schade: 1.08, als: "zonderSchild" }] },
  { id: "lang", slot: "boven", winkel: "kleermaker", waar: N, naam: "Tuniek met lange mouwen", prijs: 30, look: { id: "lang" }, kleur: "boven", tekst: "Warm, en de mouwen houden een schram tegen." },
  { id: "ruit", slot: "onder", winkel: "kleermaker", waar: O, naam: "Ruitbroek", prijs: 0, look: { id: "ruit" }, kleur: "onder" },
  { id: "lendendoek", slot: "onder", winkel: "kleermaker", waar: O, naam: "Lendendoek", prijs: 0, look: { id: "lendendoek" }, kleur: "onder" },
  { id: "broek", slot: "onder", winkel: "kleermaker", waar: W, naam: "Effen broek", prijs: 15, look: { id: "broek" }, kleur: "onder" },
  { id: "korte", slot: "onder", winkel: "kleermaker", waar: WN, naam: "Korte broek", prijs: 15, look: { id: "korte" }, kleur: "onder", bonus: { beh: 1 }, aanpassingen: [{ kenmerk: "schop", kans: 0.05 }] },
  { id: "rok", slot: "onder", winkel: "kleermaker", waar: N, naam: "Leren rok", prijs: 35, look: { id: "rok" }, kleur: "onder", tekst: "Stroken hard leer over je dijen." },
  { id: "blootsvoets", slot: "schoenen", winkel: "kleermaker", waar: O, naam: "Blootsvoets", prijs: 0, look: { id: "blootsvoets" }, aanpassingen: [{ kenmerk: "schop", schade: 1.15 }] },
  { id: "sandalen", slot: "schoenen", winkel: "kleermaker", waar: O, naam: "Sandalen", prijs: 0, look: { id: "sandalen" } },
  { id: "windsels", slot: "schoenen", winkel: "kleermaker", waar: W, naam: "Beenwindsels", prijs: 20, look: { id: "windsels" }, bonus: { sta: 4 }, aanpassingen: [{ kenmerk: "lopen", kost: 0.8 }, { kenmerk: "ren", kost: 0.9 }] },
  { id: "laarzen", slot: "schoenen", winkel: "kleermaker", waar: WN, naam: "Laarzen", prijs: 30, look: { id: "laarzen" }, bonus: { sta: 6 }, aanpassingen: [{ kenmerk: "ren", kost: 0.85 }] },
  { id: "geen-mantel", slot: "mantel", winkel: "kleermaker", waar: O, naam: "Geen mantel", prijs: 0, look: { id: "geen" } },
  { id: "mantel", slot: "mantel", winkel: "kleermaker", waar: WN, naam: "Wollen mantel", prijs: 45, look: { id: "mantel" }, kleur: "mantel", bonus: { charisma: 1 } },
  { id: "vel", slot: "mantel", buit: true, winkel: "kleermaker", waar: W, naam: "Berenvel", prijs: 110, look: { id: "vel" }, bonus: { charisma: 2 }, tekst: "Zelf gevangen, zegt de verkoper. Dik genoeg voor een knots.", aanpassingen: [{ kenmerk: "zwaar", schade: 1.06, als: "lichtGekleed" }] },
  { id: "geen-sieraad", slot: "sieraad", winkel: "kleermaker", waar: O, naam: "Geen sieraden", prijs: 0, look: { id: "geen" } },
  { id: "armbanden", slot: "sieraad", winkel: "kleermaker", waar: WN, naam: "Armbanden", prijs: 30, look: { id: "armbanden" }, bonus: { charisma: 1 } },
  { id: "torques", slot: "sieraad", winkel: "kleermaker", waar: WN, naam: "Gouden halsring", prijs: 60, look: { id: "torques" }, bonus: { charisma: 2 } },
  { id: "beide", slot: "sieraad", buit: true, winkel: "kleermaker", waar: N, naam: "Halsring + armbanden", prijs: 85, look: { id: "beide" }, bonus: { charisma: 3 } },
];
