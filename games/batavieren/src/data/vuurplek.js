// Het kampvuur van elk gebied (schermen/vuur.js): waar je op zit, hoe laat het is, en wat eromheen staat. De plaat is die van
// het kamp. licht en tint: hoe donker de avond is; de dingen: zie data/draaiboek/index.js (x in pixels van het midden, z in
// meters naar voren, dus achter het vuur is min). Wie er zit, bepaalt het verhaal (data/mening.js: makkerOp).
const AVOND = { licht: 0.62, tint: [1.08, 0.9, 0.78] }, NACHT = { licht: 0.5, tint: [0.86, 0.88, 1.12] };

export const VUURPLEK = {
  woud: { ...AVOND, zit: "stronk", pan: true, dingen: [{ ding: "boomstam", o: { ligt: true }, x: 60, z: -3.2 }, { ding: "struik", x: -300, z: -2.8 }, { ding: "struik", x: 330, z: -2.4, o: { maat: 0.8 } }] },
  noviomagus: { ...AVOND, zit: "kist", pan: true, dingen: [{ ding: "lampjes", z: -3 }, { ding: "kar", x: 290, z: -3.2 }, { ding: "mand", x: -270, z: -1.8 }] },
  castellum: { ...NACHT, zit: "kist", pan: true, dingen: [{ ding: "wapenrek", x: -250, z: -3, o: { weg: 0 } }, { ding: "standaard", x: 230, z: -2.8 }, { ding: "fakkel", x: 330, z: -2.4 }, { ding: "fakkel", x: -350, z: -2.4 }] },
  venen: { ...NACHT, zit: "stronk", dingen: [{ ding: "riet", x: -310, z: -2.6 }, { ding: "riet", x: 300, z: -2.9 }, { ding: "riet", x: 200, z: -3.6 }, { ding: "dwaallicht", x: -150, z: -5 }] },
  dorp: { licht: 0.55, tint: [1.2, 0.84, 0.68], zit: "stro", pan: true, dingen: [{ ding: "struik", x: -340, z: -3 }, { ding: "hek", x: 230, z: -3.4 }, { ding: "geit", x: -260, z: -2.2 }] },
  kust: { ...AVOND, zit: "kist", dingen: [{ ding: "boot", x: 230, z: -3.8, o: { wrak: true } }, { ding: "stapel", x: -250, z: -1.8, o: { wat: "schelpen" } }, { ding: "mand", x: -330, z: -2.6 }] },
  hoogland: { ...NACHT, zit: "steen", pan: true, dingen: [{ ding: "stenen", x: 0, z: -4 }, { ding: "schapen", x: -330, z: -3.6, o: { n: 3 } }] },
  rijn: { ...NACHT, zit: "stronk", dingen: [{ ding: "boom", x: -320, z: -3.2 }, { ding: "boom", x: 330, z: -3.4 }, { ding: "ogen", x: 120, z: -4.6 }, { ding: "struik", x: 220, z: -3 }] },
  colonia: { ...AVOND, zit: "stro", dingen: [{ ding: "paard", x: 300, z: -4.4 }, { ding: "lampjes", z: -4 }, { ding: "kar", x: -290, z: -3.2 }] },
  vetera: { ...NACHT, zit: "kist", pan: true, dingen: [{ ding: "standaard", x: -250, z: -3, o: { n: 2 } }, { ding: "wapenrek", x: 250, z: -3, o: { weg: 0 } }, { ding: "fakkel", x: 350, z: -2.2 }, { ding: "fakkel", x: -350, z: -2.2 }] },
};
