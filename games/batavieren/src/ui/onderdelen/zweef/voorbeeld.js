import { zweef } from "./zweef.js";

export default { podium: ({ stage }) => ["rood", "geel", "grijs", "groen"].forEach((kleur, i) => zweef(stage, 540, 160 + i * 20, ["-12", "KRITIEK!", "MIS", "+5"][i], kleur, 1e6)) };
