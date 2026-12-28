import { vak, vakken, vakwaarde } from "./vak.js";
import { icoon } from "../../pixel.js";

export default {
  toon: ({ niks, doek }) => [vakken(
    vak({ beeld: doek("gladius", "vak"), kleur: "#4a8ad8", niveau: 2, hoek: vakwaarde("zwaard", "12", "Schade"), titel: "Gladius", onclick: niks, gekozen: true }),
    vak({ beeld: doek("framea", "vak"), past: true, onclick: niks }),
    vak({ beeld: doek("framea", "vak"), kleur: "#b66ae8", schaduw: true, titel: "Nog niet gevonden", onclick: niks }),
    vak({ beeld: doek("framea", "vak"), niveau: "Lv 3", oordeel: 1, titel: "Beter", onclick: niks }),
    vak({ beeld: doek("gladius", "vak"), niveau: "Lv 1", oordeel: -1, vink: true, titel: "Slechter, en aangevinkt", onclick: niks }),
    vak({ leeg: true, beeld: icoon("kist", 3, { cls: "celleeg" }), onclick: niks }),
    vak({ leeg: true }))],
};
