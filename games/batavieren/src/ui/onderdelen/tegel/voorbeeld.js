import { tegel, plekken } from "./tegel.js";
import { waren } from "../waar/waar.js";

const beeld = "/bg/kamp1.webp";
export default {
  toon: ({ niks }) => [waren(
    tegel("TRAINING", niks, { beeld, focus: [200, 200], sub: "Level 12" }),
    tegel("DE TAVERNE", niks, { beeld, sub: "Komt nog", dicht: true }),
    tegel("SMID", niks, { beeld, aan: true }),
    tegel("HERBERG", niks, { beeld, sub: "Je bent gewond", tip: true })),
    plekken(tegel("SMID", niks, { beeld }))],
};
