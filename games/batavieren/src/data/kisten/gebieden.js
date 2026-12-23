import { legendeUit } from "../items/episch.js";
// De kisten van gebied 4 tot en met 10, en die van de zes raids. Velden: data/kisten.js.
// Een raidkist put uit hetzelfde spul als zijn gebied, maar met veel betere kansen, en met de legende van die baas.
const K = [
  // gebied, id, naam, [hout, donker hout, beslag], naam van de raidkist, id, legende, mods
  ["venen", "veenkist", "Veenkist", ["#4a5a3a", "#2e3a24", "#8fd05a"]],
  ["dorp", "brandkist", "Geblakerde kist", ["#3a2e2a", "#1e1614", "#ff9a3a"]],
  ["kust", "zeekist", "Zeemanskist", ["#2f5d7a", "#1e3a4e", "#e8e0c8"]],
  ["hoogland", "bergkist", "Bergkist", ["#7a8494", "#4a525e", "#f2f6fb"]],
  ["rijn", "runenkist", "Runenkist", ["#2f3a5a", "#1c2338", "#7fd0ff"]],
  ["colonia", "zilverkist", "Zilveren kist", ["#6a3f8a", "#44265c", "#e4e8f0"]],
  ["vetera", "triomfkist", "Triomfkist", ["#8a1e24", "#5a1218", "#ffd24a"]],
];
export const LEGENDEKANS = 0.1;       // de kans op de legende van een raidbaas, per kist
const RAID = [
  ["noviomagus", "cohortkist", "Kist van de Zevende", ["#7a1e24", "#4a1014", "#ffd24a"], "muurvandezevende", [{ id: "taai", kracht: 3 }, { id: "ontzag", kracht: 2 }]],
  ["noviomagus", "smeulkist", "Gesmolten kist", ["#4a2a1e", "#241410", "#ff6a2a"], "vleugelvansmeul", [{ id: "taai", kracht: 4 }, { id: "adem", kracht: 4 }]],
  ["venen", "moerkist", "Kist uit de poel", ["#2e3a1e", "#1a2212", "#b8ff5a"], "moerkloof", [{ id: "gif", kracht: 2 }, { id: "woest", kracht: 1 }]],
  ["kust", "wadkist", "Kist uit de bek", ["#a8765a", "#6a4634", "#e8f4ff"], "wadtand", [{ id: "scherp", kracht: 2 }, { id: "adem", kracht: 6 }]],
  ["rijn", "drakenkist", "Drakenkist", ["#3a2a4a", "#20162a", "#ff6a2a"], "wereldschub", [{ id: "doornen" }, { id: "taai", kracht: 4 }, { id: "ontzag", kracht: 2 }]],
  ["vetera", "godenkist", "Kist van Magusanus", ["#d9a441", "#8a5f1e", "#fff4c8"], "knotsvanmagusanus", [{ id: "donder" }, { id: "woest", kracht: 1 }, { id: "dorst" }]],
];
const kleur = ([B, b, Y]) => ({ B, b, Y });

export const maakKisten = (uitGebied) => Object.fromEntries([
  ...K.map(([gebied, id, naam, kl], i) => [id, { naam, gebied, kleuren: kleur(kl), kans: { gewoon: 44 - i, goed: 32, zeldzaam: 13 + i, episch: 11 }, uit: uitGebied(gebied) }]),
  ...RAID.map(([gebied, id, naam, kl, basis, mods]) => [id, { naam, streek: gebied, kleuren: kleur(kl), kans: { gewoon: 0, goed: 30, zeldzaam: 40, episch: 30 }, uit: uitGebied(gebied), vast: [{ basis, kans: LEGENDEKANS, mods }] }]),
]);
// Elke kist krijgt het legendarische stuk van zijn gebied erbij, met een heel kleine kans, en een grens aan je pech.
export const VONDSTKANS = { gebied: 0.005, raid: 0.02 }, ZEKER_EPISCH = { gebied: 8, raid: 3 };
export const metVondsten = (kisten) => Object.fromEntries(Object.entries(kisten).map(([id, K]) => {
  const soort = K.gebied ? "gebied" : "raid", streek = K.streek ?? K.gebied;
  return [id, { ...K, streek, zeker: ZEKER_EPISCH[soort], vast: [...(K.vast ?? []), { basis: legendeUit(streek).id, kans: VONDSTKANS[soort] }] }];
}));
