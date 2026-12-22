// Alles wat een speler aan zijn uiterlijk kan kiezen: het veld in save.ch, op welk tabblad van de
// karaktermaker het staat en wat er te kiezen valt. De maker, de dobbelsteen en de controle van
// andermans strijder (ranglijst) lezen allemaal deze lijst.
import { SKINS, LENGTE, BUIK, SCHOUDERS, SPIEREN, BENEN, HAIRCOLORS, LAYERS } from "./figuur.js";
import { GEZICHTEN, NEUZEN, OGEN, BLIKKEN, TEKENS, LIJFTEKENS } from "./figuur/gezicht.js";

// volgorde: op welke maat de knoppen gesorteerd staan (de save onthoudt de plek in de lijst, niet de volgorde)
const rij = (lijst, maat) => { const l = lijst.map((v, id) => ({ id, naam: v.naam })); return maat ? l.sort((a, b) => lijst[a.id][maat] - lijst[b.id][maat]) : l; };
const uit = (items) => Object.entries(items).map(([id, it]) => ({ id, naam: it.naam }));

// standaard(ch): wat een save zonder dit veld heeft. leeg: hoe vaak de dobbelsteen "niets" kiest.
export const UITERLIJK = [
  { veld: "huid", tab: "lichaam", naam: "Huidskleur", kleuren: SKINS, standaard: () => 2 },
  { veld: "lengte", tab: "lichaam", naam: "Lengte", keuzes: rij(LENGTE, "height"), standaard: () => 1 },
  { veld: "schouders", tab: "lichaam", naam: "Schouders", keuzes: rij(SCHOUDERS, "shoulders"), standaard: () => 1 },
  { veld: "spieren", tab: "lichaam", naam: "Spieren", keuzes: rij(SPIEREN, "muscle"), standaard: (ch) => ch.schouders ?? 1 },
  { veld: "buik", tab: "lichaam", naam: "Buik", keuzes: rij(BUIK, "belly"), standaard: () => 1 },
  { veld: "benen", tab: "lichaam", naam: "Benen", keuzes: rij(BENEN, "legs"), standaard: () => 1 },
  { veld: "lijf", tab: "lichaam", naam: "Op het lijf", keuzes: uit(LIJFTEKENS), standaard: () => "geen", leeg: 0.6 },
  { veld: "gezicht", tab: "gezicht", naam: "Vorm", keuzes: rij(GEZICHTEN), standaard: () => 0 },
  { veld: "blik", tab: "gezicht", naam: "Blik", keuzes: rij(BLIKKEN), standaard: () => 0 },
  { veld: "neus", tab: "gezicht", naam: "Neus", keuzes: rij(NEUZEN), standaard: () => 0 },
  { veld: "ogen", tab: "gezicht", naam: "Ogen", kleuren: OGEN, standaard: () => 0 },
  { veld: "teken", tab: "gezicht", naam: "Op het gezicht", keuzes: uit(TEKENS), standaard: () => "geen", leeg: 0.5 },
  { veld: "kapsel", tab: "haar", naam: "Kapsel", keuzes: uit(LAYERS.haar.items), standaard: () => "knot" },
  { veld: "haarkleur", tab: "haar", naam: "Haarkleur", kleuren: HAIRCOLORS, standaard: () => 3 },
  { veld: "baard", tab: "haar", naam: "Baard", keuzes: uit(LAYERS.baard.items), standaard: () => "kort" },
];

// Een kapsel voor later: zet er in kapsels.js slot: { open: (save) => ..., tekst: "Win van Vulcanus" } bij.
// Zonder tekst blijft het onzichtbaar tot het open is. Nu staat er nog niets op slot.
export const kapselOpen = (item, save) => !item.slot || !!(save && item.slot.open(save));

const ids = (u) => (u.kleuren ? u.kleuren.map((_, i) => i) : u.keuzes.map((k) => k.id));
// Bestaat elke keuze nog? Een veld dat ontbreekt is goed: dat is de standaard.
export const uiterlijkGeldig = (ch) => UITERLIJK.every((u) => ch[u.veld] == null || ids(u).includes(ch[u.veld]));

// rnd(n): een heel getal van 0 tot n
export const willekeurig = (rnd, save) => Object.fromEntries(UITERLIJK.map((u) => {
  if (u.leeg && rnd(100) < u.leeg * 100) return [u.veld, "geen"];
  const l = ids(u).filter((id) => u.veld !== "kapsel" || kapselOpen(LAYERS.haar.items[id], save));
  return [u.veld, l[rnd(l.length)]];
}));
