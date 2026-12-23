// De gezichten van wie je onderweg tegenkomt (wie in data/onderweg/*.js). Zelfde vorm als de mensen in data/mensen.js.
const g = ([huid, lengte, buik, schouders], [haar, kleur], baard, boven, rest = {}) => ({ ch: { huid, lengte, buik, schouders }, haar: { id: haar, kleur }, baard: { id: baard }, uitrusting: { boven, onder: { id: "broek", kleur: "#4a3a2a" }, schoenen: { id: "laarzen" }, ...rest } });
const tuniek = (kleur, trim) => ({ id: "tuniek", kleur, trim }), lang = (kleur, trim) => ({ id: "lang", kleur, trim }), HELM = { helm: { id: "galea" }, pantser: { id: "lorica" } };

export const GEZICHTEN = {
  soldaat: g([4, 1, 0, 1], ["kort", "#3a2a1a"], "stoppel", tuniek("#b8323a", "#e8b830"), { pantser: { id: "lorica" } }),
  rekruut: g([2, 0, 0, 0], ["warrig", "#c9a040"], "geen", tuniek("#b8323a", "#e8b830"), HELM),
  jongen: g([2, 0, 0, 0], ["warrig", "#c9a040"], "geen", lang("#5f8f3a", "#c9b48e")),
  herder: g([2, 1, 0, 0], ["halflos", "#c9a040"], "stoppel", lang("#8a7a5a", "#c9b48e"), { mantel: { id: "vel" } }),
  bouwer: g([4, 1, 1, 0], ["romeins", "#4a3a2a"], "geen", tuniek("#e4dcc6", "#8a6a2a")),
  inner: g([3, 0, 2, 0], ["kalend", "#5a4a3a"], "sik", tuniek("#6a3f8a", "#e8b830"), { sieraad: { id: "beide" } }),
  boerin: g([2, 1, 1, 1], ["vlechtkroon", "#a86a2a"], "geen", lang("#8a4a2a", "#e4dcc6")),
  moeder: g([1, 0, 1, 0], ["vlecht", "#d8d4c8"], "geen", lang("#4a5a6a", "#c9cfd8")),
  vluchter: g([1, 1, 0, 1], ["vlechten", "#e8c060"], "snor", lang("#6a5a3a", "#4a3a2a"), { mantel: { id: "mantel", kleur: "#8a1e24" } }),
  voerman: g([3, 1, 2, 1], ["warrig", "#6a4a2a"], "ruig", lang("#6a4426", "#c9a040")),
  gokker: g([5, 1, 0, 0], ["krullen", "#1e1a18"], "snor", tuniek("#c0581e", "#e8b830")),
};
