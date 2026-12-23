import { vonken, confetti, sterretjes, vlammen } from "./deeltjes.js";
import { knop } from "../knop/knop.js";

export default { toon: ({ stage, rij }) => [rij(
  knop("Vonken", () => vonken(stage, 560, 200, ["#fff", "#ffd84a"], 20)),
  knop("Confetti", () => confetti(stage, ["#e8b830", "#b8323a"], 40)),
  knop("Sterretjes", () => sterretjes(stage, 560, 180)),
  knop("Vlammen", () => vlammen(stage, 560, 240)))] };
