import { smeedstuk } from "./smeedstuk.js";
import { icoon } from "../../pixel.js";
import { knop } from "../knop/knop.js";

const maak = () => smeedstuk({ beeld: icoon("zwaard", 6), gereedschap: "hamer", naam: "Het zwaard van de allerlaatste legioensmid", kleur: "#5fa8e8" });
export default { toon: ({ rij }) => {
  const A = maak(), B = maak(); let i = 0;
  B.af({ beeld: icoon("zwaard", 6), kleur: "#5fa8e8", van: "Lv 3", naar: "Lv 4", regels: [["schade", "20–32", "22–35"], ["kritiek", "8%", "9%"]], extra: "Hij glanst nu!" });
  return [A.el, rij(knop("Sla", () => A.slag(["#fff", "#ffd84a", "#ff8a2a"], i++ % 3))), B.el];
} };
