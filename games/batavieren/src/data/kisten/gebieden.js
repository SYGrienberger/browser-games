// De kisten van gebied 4 tot en met 10, en die van de zes raids. Velden: data/kisten.js.
// Een raidkist put uit hetzelfde spul als zijn gebied, maar met betere kansen en een legendarisch stuk erbij.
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
  ...K.map(([gebied, id, naam, kl], i) => [id, { naam, gebied, kleuren: kleur(kl), kans: { gewoon: 52 - i * 2, goed: 32, zeldzaam: 13 + i, legendarisch: 3 + i }, uit: uitGebied(gebied) }]),
  ...RAID.map(([gebied, id, naam, kl, basis, mods]) => [id, { naam, kleuren: kleur(kl), kans: { gewoon: 0, goed: 45, zeldzaam: 40, legendarisch: 15 }, uit: uitGebied(gebied), vast: [{ basis, kans: LEGENDEKANS, mods }] }]),
]);
